package com.jaya.service.excel;

import com.jaya.models.Budget;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class BudgetExcelParserTest {

    private static final String[] EXPORT_HEADERS = {
            "BudgetModel ID", "Name", "Description", "Amount", "Remaining Amount",
            "Start Date", "End Date", "Has Expenses", "Expenses Ids"};

    private final BudgetExcelParser parser = new BudgetExcelParser();

    @Test
    void readsExportedBudgetsSheetAndSkipsInvalidRows() throws Exception {
        MockMultipartFile file = workbook("Budgets", EXPORT_HEADERS, new Object[][]{
                {1, "Groceries", "Monthly food", 500.0, 120.0,
                        LocalDate.of(2027, 1, 1), LocalDate.of(2027, 1, 31), "false", ""},
                {null, "Rent", null, "1,200.50", null, "2027-02-01", "2027-02-28", "false", null},
                {null, null, null, null, null, null, null, null, null},
                {null, "Reversed", null, "50", null, "2027-03-10", "2027-03-01", "false", null},
                {null, "Negative", null, "-20", null, "2027-03-01", "2027-03-31", "false", null},
                {null, "Bad date", null, "100", null, "not a date", "2027-03-31", "false", null},
                {null, "Zero", null, "0", null, "2027-04-01", "2027-04-30", "false", null},
                {null, null, null, "75", null, "2027-05-01", "2027-05-31", "false", null}
        });

        BudgetExcelParser.ParseResult result = parser.parse(file);

        assertEquals(2, result.budgets().size());
        assertEquals(5, result.skippedRows());

        Budget groceries = result.budgets().get(0);
        assertEquals("Groceries", groceries.getName());
        assertEquals("Monthly food", groceries.getDescription());
        assertEquals(500.0, groceries.getAmount());
        assertEquals(500.0, groceries.getRemainingAmount());
        assertEquals(LocalDate.of(2027, 1, 1), groceries.getStartDate());
        assertEquals(LocalDate.of(2027, 1, 31), groceries.getEndDate());

        Budget rent = result.budgets().get(1);
        assertEquals(1200.5, rent.getAmount());
        assertEquals(LocalDate.of(2027, 2, 1), rent.getStartDate());
    }

    @Test
    void fallsBackToFirstSheetWhenBudgetsSheetIsMissing() throws Exception {
        MockMultipartFile file = workbook("Sheet1", new String[]{"Name", "Amount", "Start Date", "End Date"},
                new Object[][]{{"Utilities", 90, "2027-01-01", "2027-01-31"}});

        BudgetExcelParser.ParseResult result = parser.parse(file);

        assertEquals(1, result.budgets().size());
        assertEquals("Utilities", result.budgets().get(0).getName());
        assertEquals(0, result.skippedRows());
    }

    @Test
    void rejectsFileWithoutRequiredColumns() throws Exception {
        MockMultipartFile file = workbook("Budgets", new String[]{"Name", "Description"},
                new Object[][]{{"Groceries", "food"}});

        IllegalArgumentException error = assertThrows(IllegalArgumentException.class, () -> parser.parse(file));

        assertTrue(error.getMessage().contains("Amount"));
    }

    private static MockMultipartFile workbook(String sheetName, String[] headers, Object[][] rows) throws IOException {
        try (XSSFWorkbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet(sheetName);
            CellStyle dateStyle = workbook.createCellStyle();
            dateStyle.setDataFormat(workbook.getCreationHelper().createDataFormat().getFormat("yyyy-mm-dd"));

            Row header = sheet.createRow(0);
            for (int column = 0; column < headers.length; column++) {
                header.createCell(column).setCellValue(headers[column]);
            }
            for (int rowIndex = 0; rowIndex < rows.length; rowIndex++) {
                Row row = sheet.createRow(rowIndex + 1);
                for (int column = 0; column < rows[rowIndex].length; column++) {
                    Object value = rows[rowIndex][column];
                    if (value == null) {
                        continue;
                    }
                    Cell cell = row.createCell(column);
                    if (value instanceof LocalDate date) {
                        cell.setCellValue(Date.from(date.atStartOfDay(ZoneId.systemDefault()).toInstant()));
                        cell.setCellStyle(dateStyle);
                    } else if (value instanceof Number number) {
                        cell.setCellValue(number.doubleValue());
                    } else {
                        cell.setCellValue(value.toString());
                    }
                }
            }
            workbook.write(out);
            return new MockMultipartFile("file", "budgets.xlsx",
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", out.toByteArray());
        }
    }
}
