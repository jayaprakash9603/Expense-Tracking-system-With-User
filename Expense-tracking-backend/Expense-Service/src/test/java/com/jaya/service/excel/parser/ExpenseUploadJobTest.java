package com.jaya.service.excel.parser;

import com.jaya.models.Expense;
import com.jaya.util.BulkProgressTracker;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.junit.jupiter.api.Test;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class ExpenseUploadJobTest {

    @Test
    void parserReportsProgressFromHeaderToLastRow() throws IOException {
        byte[] workbook = buildWorkbook(3);
        List<int[]> calls = new ArrayList<>();

        List<Expense> expenses = new ExpenseExcelParser().parseExpenses(
                new ByteArrayInputStream(workbook),
                (processed, total) -> calls.add(new int[] { processed, total }));

        assertThat(expenses).hasSize(3);
        assertThat(calls.get(0)).containsExactly(0, 3);
        assertThat(calls.get(calls.size() - 1)).containsExactly(3, 3);
    }

    @Test
    void trackerUpdatesParsePercentAndStoresResult() {
        BulkProgressTracker tracker = new BulkProgressTracker();
        String jobId = tracker.start(7, 0, "Reading file");

        tracker.updateParseProgress(jobId, 5, 10);
        assertThat(tracker.get(jobId).getPercent()).isEqualTo(50);
        assertThat(tracker.get(jobId).getProcessed()).isEqualTo(5);

        List<String> rows = List.of("row-1");
        tracker.storeResult(jobId, rows);
        List<String> stored = tracker.getResult(jobId);
        assertThat(stored).containsExactly("row-1");
    }

    private byte[] buildWorkbook(int dataRows) throws IOException {
        try (XSSFWorkbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("Expenses");
            Row header = sheet.createRow(0);
            header.createCell(0).setCellValue("Date");
            header.createCell(1).setCellValue("Amount");
            header.createCell(2).setCellValue("Expense Name");

            CellStyle dateStyle = workbook.createCellStyle();
            dateStyle.setDataFormat(workbook.getCreationHelper().createDataFormat().getFormat("yyyy-mm-dd"));

            for (int i = 1; i <= dataRows; i++) {
                Row row = sheet.createRow(i);
                Cell dateCell = row.createCell(0);
                dateCell.setCellValue(java.util.Date.from(
                        LocalDate.of(2026, 12, i).atStartOfDay(ZoneId.systemDefault()).toInstant()));
                dateCell.setCellStyle(dateStyle);
                row.createCell(1).setCellValue(10.0 * i);
                row.createCell(2).setCellValue("Item " + i);
            }
            workbook.write(out);
            return out.toByteArray();
        }
    }
}
