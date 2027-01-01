package com.jaya.service.excel.parser;

import com.jaya.models.Expense;
import com.jaya.models.ExpenseDetails;
import com.jaya.service.excel.util.DataParser;
import com.jaya.service.excel.util.ExcelCellReader;
import com.jaya.service.excel.util.ExcelColumnMapper;
import org.apache.poi.ss.usermodel.*;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;





@Component
public class ExpenseExcelParser {

    private static final int MAX_DATA_ROWS = 10000;
    private static final int PROGRESS_EVERY_ROWS = 50;

    /** Receives (rowsProcessed, totalRows) while a file is parsed, so callers can report progress. */
    @FunctionalInterface
    public interface ParseProgressListener {
        void onProgress(int processedRows, int totalRows);
    }

    public List<Expense> parseExpenses(MultipartFile file) throws IOException {
        try (InputStream input = file.getInputStream()) {
            return parseExpenses(input, null);
        }
    }

    public List<Expense> parseExpenses(InputStream input, ParseProgressListener listener) throws IOException {
        List<Expense> expenses = new ArrayList<>();

        try (Workbook workbook = WorkbookFactory.create(input)) {
            Sheet sheet = workbook.getSheetAt(0);
            FormulaEvaluator evaluator = workbook.getCreationHelper().createFormulaEvaluator();

            
            Row headerRow = sheet.getRow(0);
            if (headerRow == null) {
                return expenses;
            }

            ExcelColumnMapper columnMapper = new ExcelColumnMapper(headerRow, evaluator);

            int lastRow = Math.min(sheet.getLastRowNum(), MAX_DATA_ROWS + 1);
            if (listener != null) {
                listener.onProgress(0, lastRow);
            }
            for (int r = 1; r <= lastRow && expenses.size() < MAX_DATA_ROWS; r++) {
                Row row = sheet.getRow(r);
                if (row != null) {
                    Expense expense = parseExpenseRow(row, columnMapper, evaluator);
                    if (expense != null) {
                        expenses.add(expense);
                    }
                }
                if (listener != null && (r % PROGRESS_EVERY_ROWS == 0 || r == lastRow)) {
                    listener.onProgress(r, lastRow);
                }
            }
        }

        return expenses;
    }

    


    private Expense parseExpenseRow(Row row, ExcelColumnMapper columnMapper, FormulaEvaluator evaluator) {
        
        LocalDate date = parseDate(row, columnMapper, evaluator);
        if (date == null) {
            return null; 
        }

        
        Double amount = parseAmount(row, columnMapper, evaluator);
        if (amount == null) {
            return null; 
        }

        
        Expense expense = new Expense();
        ExpenseDetails details = new ExpenseDetails();

        expense.setDate(date);
        details.setAmount(amount);

        
        details.setExpenseName(columnMapper.getCellValue(row, evaluator,
                "Expense Name", "Description", "Name", "Expense"));

        details.setType(columnMapper.getCellValue(row, evaluator, "Type"));

        details.setPaymentMethod(columnMapper.getCellValue(row, evaluator,
                "Payment Method", "Payment", "Method"));

        
        Cell netAmountCell = columnMapper.getCell(row, "Net Amount", "Net");
        Double netAmount = ExcelCellReader.getCellValueAsDouble(netAmountCell, evaluator);
        details.setNetAmount(netAmount != null ? netAmount : amount);

        details.setComments(columnMapper.getCellValue(row, evaluator,
                "Comments", "Comment", "Notes", "Remark"));

        
        Cell creditDueCell = columnMapper.getCell(row, "Credit Due", "Credit_Due", "CreditDue", "Credit");
        Double creditDue = ExcelCellReader.getCellValueAsDouble(creditDueCell, evaluator);
        details.setCreditDue(creditDue != null ? creditDue : 0.0);

        
        Cell categoryIdCell = columnMapper.getCell(row, "ExpenseCategory ID", "Category_Id", "CategoryId");
        expense.setCategoryId(ExcelCellReader.getCellValueAsInteger(categoryIdCell, evaluator));

        expense.setCategoryName(columnMapper.getCellValue(row, evaluator,
                "ExpenseCategory Name", "ExpenseCategory", "CategoryName"));

        
        expense.setExpense(details);
        details.setExpense(expense);

        return expense;
    }

    


    private LocalDate parseDate(Row row, ExcelColumnMapper columnMapper, FormulaEvaluator evaluator) {
        Cell dateCell = columnMapper.getCell(row, "Date", "Transaction Date", "Day");
        return ExcelCellReader.getCellValueAsLocalDate(dateCell, evaluator);
    }

    


    private Double parseAmount(Row row, ExcelColumnMapper columnMapper, FormulaEvaluator evaluator) {
        Cell amountCell = columnMapper.getCell(row, "Amount", "Amt", "Value", "Price");
        return ExcelCellReader.getCellValueAsDouble(amountCell, evaluator);
    }
}

