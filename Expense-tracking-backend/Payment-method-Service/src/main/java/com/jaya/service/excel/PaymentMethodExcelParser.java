package com.jaya.service.excel;

import com.jaya.models.PaymentMethod;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.FormulaEvaluator;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.usermodel.WorkbookFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * Reads payment methods from an uploaded workbook. The "Payment Methods" sheet is preferred, then the
 * "Payment Method Summary" sheet from the report export (its name column is "Payment Method"), then the first sheet.
 * Columns are matched by header name, so their order does not matter.
 */
@Component
public class PaymentMethodExcelParser {

    public static final int MAX_PAYMENT_METHOD_ROWS = 5000;
    static final String DEFAULT_TYPE = "expense";

    private static final List<String> PREFERRED_SHEETS = List.of("Payment Methods", "Payment Method Summary");
    private static final Set<String> TYPES = Set.of("expense", "income", "both");
    private static final Set<String> TRUE_VALUES = Set.of("true", "yes", "y", "1", "x");

    private static final Map<String, List<String>> COLUMN_ALIASES = Map.of(
            "name", List.of("name", "paymentmethod", "paymentmethodname", "method"),
            "type", List.of("type", "paymenttype"),
            "description", List.of("description", "notes"),
            "color", List.of("color", "colour"),
            "icon", List.of("icon"),
            "global", List.of("isglobal", "global"));

    /**
     * Payment methods that passed the checks, plus the number of non-empty rows that were skipped.
     */
    public record ParseResult(List<PaymentMethod> paymentMethods, int skippedRows) {
    }

    public ParseResult parse(MultipartFile file) throws IOException {
        try (Workbook workbook = WorkbookFactory.create(file.getInputStream())) {
            Sheet sheet = findSheet(workbook);
            if (sheet == null || sheet.getPhysicalNumberOfRows() == 0) {
                return new ParseResult(List.of(), 0);
            }

            DataFormatter formatter = new DataFormatter();
            FormulaEvaluator evaluator = workbook.getCreationHelper().createFormulaEvaluator();
            Map<String, Integer> columns = mapColumns(sheet.getRow(sheet.getFirstRowNum()), formatter, evaluator);
            if (!columns.containsKey("name")) {
                throw new IllegalArgumentException("The Excel file must have a Name column in its header row.");
            }

            int firstDataRow = sheet.getFirstRowNum() + 1;
            int lastRow = sheet.getLastRowNum();
            if (lastRow - firstDataRow + 1 > MAX_PAYMENT_METHOD_ROWS) {
                throw new IllegalArgumentException(
                        "Import at most " + MAX_PAYMENT_METHOD_ROWS + " payment methods at a time.");
            }

            List<PaymentMethod> paymentMethods = new ArrayList<>();
            int skipped = 0;
            for (int index = firstDataRow; index <= lastRow; index++) {
                Row row = sheet.getRow(index);
                if (row == null) {
                    continue;
                }
                String name = cellText(row, columns.get("name"), formatter, evaluator);
                String type = cellText(row, columns.get("type"), formatter, evaluator);
                String description = cellText(row, columns.get("description"), formatter, evaluator);
                String color = cellText(row, columns.get("color"), formatter, evaluator);
                String icon = cellText(row, columns.get("icon"), formatter, evaluator);
                String global = cellText(row, columns.get("global"), formatter, evaluator);

                if (name.isEmpty() && type.isEmpty() && description.isEmpty()
                        && color.isEmpty() && icon.isEmpty() && global.isEmpty()) {
                    continue;
                }
                if (name.isEmpty()) {
                    skipped++;
                    continue;
                }
                paymentMethods.add(toPaymentMethod(name, type, description, color, icon, global));
            }
            return new ParseResult(paymentMethods, skipped);
        }
    }

    private static Sheet findSheet(Workbook workbook) {
        for (String preferred : PREFERRED_SHEETS) {
            Sheet sheet = workbook.getSheet(preferred);
            if (sheet != null) {
                return sheet;
            }
        }
        return workbook.getNumberOfSheets() > 0 ? workbook.getSheetAt(0) : null;
    }

    private static PaymentMethod toPaymentMethod(String name, String type, String description,
                                                 String color, String icon, String global) {
        PaymentMethod paymentMethod = new PaymentMethod();
        paymentMethod.setName(name);
        paymentMethod.setType(normalizeType(type));
        paymentMethod.setDescription(description);
        paymentMethod.setColor(color);
        paymentMethod.setIcon(icon);
        paymentMethod.setGlobal(TRUE_VALUES.contains(global.toLowerCase(Locale.ROOT)));
        return paymentMethod;
    }

    /** Known types are kept; blank or unknown values fall back to the app's default "expense" type. */
    private static String normalizeType(String text) {
        String normalized = text.toLowerCase(Locale.ROOT);
        return TYPES.contains(normalized) ? normalized : DEFAULT_TYPE;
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
}
