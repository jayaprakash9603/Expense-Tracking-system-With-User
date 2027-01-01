package com.jaya.service.excel;

import com.jaya.models.Budget;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellType;
import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.DateUtil;
import org.apache.poi.ss.usermodel.FormulaEvaluator;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.usermodel.WorkbookFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Reads budgets from an uploaded workbook. The "Budgets" sheet written by the report export is preferred,
 * otherwise the first sheet is used. Columns are matched by header name, so their order does not matter.
 * Rows that cannot become a valid budget are counted as skipped instead of failing the whole file.
 */
@Component
public class BudgetExcelParser {

    public static final int MAX_BUDGET_ROWS = 5000;
    static final String PREFERRED_SHEET = "Budgets";

    private static final Map<String, List<String>> COLUMN_ALIASES = Map.of(
            "name", List.of("name", "budgetname"),
            "description", List.of("description", "notes"),
            "amount", List.of("amount", "budgetamount", "limit"),
            "startDate", List.of("startdate", "start", "from"),
            "endDate", List.of("enddate", "end", "to"));

    private static final List<String> REQUIRED_FIELDS = List.of("name", "amount", "startDate", "endDate");

    /**
     * Budgets that passed the checks, plus the number of non-empty rows that were skipped.
     */
    public record ParseResult(List<Budget> budgets, int skippedRows) {
    }

    public ParseResult parse(MultipartFile file) throws IOException {
        try (Workbook workbook = WorkbookFactory.create(file.getInputStream())) {
            Sheet sheet = workbook.getSheet(PREFERRED_SHEET);
            if (sheet == null && workbook.getNumberOfSheets() > 0) {
                sheet = workbook.getSheetAt(0);
            }
            if (sheet == null || sheet.getPhysicalNumberOfRows() == 0) {
                return new ParseResult(List.of(), 0);
            }

            DataFormatter formatter = new DataFormatter();
            FormulaEvaluator evaluator = workbook.getCreationHelper().createFormulaEvaluator();
            Map<String, Integer> columns = mapColumns(sheet.getRow(sheet.getFirstRowNum()), formatter, evaluator);
            if (!columns.keySet().containsAll(REQUIRED_FIELDS)) {
                throw new IllegalArgumentException(
                        "The Excel file must have Name, Amount, Start Date and End Date columns in its header row.");
            }

            int firstDataRow = sheet.getFirstRowNum() + 1;
            int lastRow = sheet.getLastRowNum();
            if (lastRow - firstDataRow + 1 > MAX_BUDGET_ROWS) {
                throw new IllegalArgumentException(
                        "Import at most " + MAX_BUDGET_ROWS + " budgets at a time.");
            }

            List<Budget> budgets = new ArrayList<>();
            int skipped = 0;
            for (int index = firstDataRow; index <= lastRow; index++) {
                Row row = sheet.getRow(index);
                if (row == null) {
                    continue;
                }
                String name = cellText(row, columns.get("name"), formatter, evaluator);
                String description = cellText(row, columns.get("description"), formatter, evaluator);
                String amountText = cellText(row, columns.get("amount"), formatter, evaluator);
                LocalDate startDate = cellDate(row, columns.get("startDate"), formatter, evaluator);
                LocalDate endDate = cellDate(row, columns.get("endDate"), formatter, evaluator);

                if (name.isEmpty() && description.isEmpty() && amountText.isEmpty()
                        && startDate == null && endDate == null) {
                    continue;
                }
                Budget budget = toBudget(name, description, amountText, startDate, endDate);
                if (budget == null) {
                    skipped++;
                } else {
                    budgets.add(budget);
                }
            }
            return new ParseResult(budgets, skipped);
        }
    }

    private static Budget toBudget(String name, String description, String amountText,
                                   LocalDate startDate, LocalDate endDate) {
        Double amount = parseAmount(amountText);
        if (name.isEmpty() || amount == null || amount <= 0
                || startDate == null || endDate == null || startDate.isAfter(endDate)) {
            return null;
        }
        Budget budget = new Budget();
        budget.setName(name);
        budget.setDescription(description);
        budget.setAmount(amount);
        budget.setRemainingAmount(amount);
        budget.setStartDate(startDate);
        budget.setEndDate(endDate);
        return budget;
    }

    private static Double parseAmount(String text) {
        String normalized = text.replace(",", "");
        if (normalized.isEmpty()) {
            return null;
        }
        try {
            double value = Double.parseDouble(normalized);
            return Double.isFinite(value) ? value : null;
        } catch (NumberFormatException ex) {
            return null;
        }
    }

    private static Map<String, Integer> mapColumns(Row header, DataFormatter formatter, FormulaEvaluator evaluator) {
        Map<String, Integer> headerIndex = new HashMap<>();
        for (Cell cell : header) {
            String key = normalizeHeader(formatter.formatCellValue(cell, evaluator));
            if (!key.isEmpty()) {
                headerIndex.putIfAbsent(key, cell.getColumnIndex());
            }
        }
        Map<String, Integer> columns = new HashMap<>();
        COLUMN_ALIASES.forEach((field, aliases) -> aliases.stream()
                .filter(headerIndex::containsKey)
                .findFirst()
                .ifPresent(alias -> columns.put(field, headerIndex.get(alias))));
        return columns;
    }

    private static String normalizeHeader(String text) {
        return text.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]", "");
    }

    private static String cellText(Row row, Integer column, DataFormatter formatter, FormulaEvaluator evaluator) {
        if (column == null) {
            return "";
        }
        Cell cell = row.getCell(column);
        return cell == null ? "" : formatter.formatCellValue(cell, evaluator).trim();
    }

    private static LocalDate cellDate(Row row, Integer column, DataFormatter formatter, FormulaEvaluator evaluator) {
        if (column == null) {
            return null;
        }
        Cell cell = row.getCell(column);
        if (cell == null) {
            return null;
        }
        if (cell.getCellType() == CellType.NUMERIC && DateUtil.isCellDateFormatted(cell)) {
            return cell.getLocalDateTimeCellValue().toLocalDate();
        }
        String text = formatter.formatCellValue(cell, evaluator).trim();
        if (text.isEmpty()) {
            return null;
        }
        try {
            return LocalDate.parse(text);
        } catch (DateTimeParseException ex) {
            return null;
        }
    }
}
