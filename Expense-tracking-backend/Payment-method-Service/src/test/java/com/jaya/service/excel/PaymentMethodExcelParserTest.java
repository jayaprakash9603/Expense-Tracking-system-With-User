package com.jaya.service.excel;

import com.jaya.models.PaymentMethod;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class PaymentMethodExcelParserTest {

    private final PaymentMethodExcelParser parser = new PaymentMethodExcelParser();

    @Test
    void readsPaymentMethodsSheetWithDefaultsAndSkipsRowsWithoutName() throws Exception {
        MockMultipartFile file = workbook("Payment Methods",
                new String[]{"Name", "Type", "Description", "Color", "Icon", "Is Global"},
                new Object[][]{
                        {"Cash", "Income", "Wallet", "#22c55e", "wallet", "yes"},
                        {"HDFC Card", null, null, null, null, null},
                        {null, null, null, null, null, null},
                        {null, "expense", "No name here", null, null, null},
                        {"   ", "both", null, null, null, "false"},
                        {"Cheque", "Cash", null, null, null, "no"}
                });

        PaymentMethodExcelParser.ParseResult result = parser.parse(file);

        assertEquals(3, result.paymentMethods().size());
        assertEquals(2, result.skippedRows());

        PaymentMethod cash = result.paymentMethods().get(0);
        assertEquals("Cash", cash.getName());
        assertEquals("income", cash.getType());
        assertEquals("Wallet", cash.getDescription());
        assertEquals("#22c55e", cash.getColor());
        assertEquals("wallet", cash.getIcon());
        assertTrue(cash.isGlobal());

        PaymentMethod card = result.paymentMethods().get(1);
        assertEquals("HDFC Card", card.getName());
        assertEquals("expense", card.getType());
        assertEquals("", card.getDescription());
        assertEquals(false, card.isGlobal());

        // "Cash" is not a known type, so the row falls back to the default type.
        PaymentMethod cheque = result.paymentMethods().get(2);
        assertEquals("Cheque", cheque.getName());
        assertEquals("expense", cheque.getType());
        assertEquals(false, cheque.isGlobal());
    }

    @Test
    void readsNamesFromReportSummarySheetWhenPaymentMethodsSheetIsMissing() throws Exception {
        MockMultipartFile file = workbook("Payment Method Summary",
                new String[]{"Payment Method", "Total Amount", "Number of Expenses"},
                new Object[][]{{"UPI", 1200, 4}, {"Credit Card", 800, 2}});

        PaymentMethodExcelParser.ParseResult result = parser.parse(file);

        List<String> names = result.paymentMethods().stream().map(PaymentMethod::getName).toList();
        assertEquals(List.of("UPI", "Credit Card"), names);
        assertEquals("expense", result.paymentMethods().get(0).getType());
    }

    @Test
    void rejectsFileWithoutNameColumn() throws Exception {
        MockMultipartFile file = workbook("Payment Methods", new String[]{"Type", "Description"},
                new Object[][]{{"expense", "food"}});

        IllegalArgumentException error = assertThrows(IllegalArgumentException.class, () -> parser.parse(file));

        assertTrue(error.getMessage().contains("Name"));
    }

    private static MockMultipartFile workbook(String sheetName, String[] headers, Object[][] rows) throws IOException {
        try (XSSFWorkbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet(sheetName);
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
                    if (value instanceof Number number) {
                        cell.setCellValue(number.doubleValue());
                    } else {
                        cell.setCellValue(value.toString());
                    }
                }
            }
            workbook.write(out);
            return new MockMultipartFile("file", "payment-methods.xlsx",
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", out.toByteArray());
        }
    }
}
