import { recalculateBudgetSpent } from "@/infrastructure/demo/domain/demoBudgetAccounting";
import { parseDemoExpenseWorkbook } from "@/infrastructure/demo/domain/demoExpenseImport";
import { createExpenseFromBody } from "@/infrastructure/demo/handlers/demoExpenseRoutes";
import { nextDemoId, saveDemoStore } from "@/infrastructure/demo/store/demoStore";

const demoJobs = new Map();
let demoJobSequence = 0;

function registerDemoJob(progress, result = null) {
  demoJobSequence += 1;
  const jobId = `demo-job-${demoJobSequence}`;
  demoJobs.set(jobId, { progress, result });
  return jobId;
}

function completedProgress(total, message) {
  return {
    status: "COMPLETED",
    percent: 100,
    processed: total,
    total,
    saved: total,
    skipped: 0,
    message,
  };
}

function persistCreatedExpenses(store, items) {
  const rows = items.map((item) => createExpenseFromBody(store, item, nextDemoId(store)));
  store.expenses = [...rows, ...store.expenses];
  recalculateBudgetSpent(store);
  saveDemoStore(store);
  return rows;
}

function deleteDemoExpense(store, id) {
  const exists = store.expenses.some((e) => String(e.id) === String(id));
  if (!exists) return false;
  store.expenses = store.expenses.filter((e) => String(e.id) !== String(id));
  recalculateBudgetSpent(store);
  saveDemoStore(store);
  return true;
}

function handleCreate(ctx) {
  const { body, store, resolveDemoData, rejectDemoHttp } = ctx;
  const items = Array.isArray(body?.items) ? body.items : [];
  if (items.length === 0) return rejectDemoHttp(400, "items is required");

  if (body.processingMode === "ASYNC") {
    const rows = persistCreatedExpenses(store, items);
    const jobId = registerDemoJob(completedProgress(rows.length, "Bulk create completed"));
    return resolveDemoData(
      {
        jobId,
        status: "QUEUED",
        jobType: "EXPENSE_BULK_CREATE",
        totalRecords: items.length,
        processedRecords: rows.length,
        failedRecords: 0,
      },
      202,
    );
  }

  return resolveDemoData(persistCreatedExpenses(store, items), 201);
}

function handleDelete(ctx, id) {
  const { store, resolveDemoData, rejectDemoHttp } = ctx;
  if (!deleteDemoExpense(store, id)) return rejectDemoHttp(404, "Expense not found");
  return resolveDemoData({ success: true, data: null });
}

async function handleImport(ctx) {
  const { body, store, resolveDemoData, rejectDemoHttp } = ctx;
  const file = typeof body?.get === "function" ? body.get("file") : null;
  if (!file || typeof file.arrayBuffer !== "function") {
    return rejectDemoHttp(400, "File is required");
  }
  const rows = parseDemoExpenseWorkbook(await file.arrayBuffer(), store);
  const jobId = registerDemoJob(
    completedProgress(rows.length, `Parsed ${rows.length} rows`),
    rows,
  );
  return resolveDemoData({ jobId, status: "QUEUED", jobType: "EXCEL_IMPORT" }, 202);
}

function handleImportStatus(ctx, jobId) {
  const { resolveDemoData, rejectDemoHttp } = ctx;
  const job = demoJobs.get(String(jobId));
  if (!job) return rejectDemoHttp(404, "Import job not found");
  return resolveDemoData(job.progress);
}

function handleImportResult(ctx, jobId) {
  const { resolveDemoData, rejectDemoHttp } = ctx;
  const job = demoJobs.get(String(jobId));
  if (!job) return rejectDemoHttp(404, "Import job not found");
  if (job.progress.status !== "COMPLETED") return rejectDemoHttp(409, "Import not completed");
  return resolveDemoData(job.result ?? []);
}

function handleJobProgress(ctx, jobId) {
  const job = demoJobs.get(String(jobId));
  if (!job) return null;
  return ctx.resolveDemoData(job.progress);
}

export async function tryDemoExpenseV1Routes(ctx) {
  const { method, path } = ctx;

  if (method === "POST" && path === "/api/v1/expenses") return handleCreate(ctx);
  if (method === "POST" && path === "/api/v1/expenses/imports") return handleImport(ctx);

  const importStatus = path.match(/^\/api\/v1\/expenses\/imports\/([^/]+)$/);
  if (method === "GET" && importStatus) return handleImportStatus(ctx, importStatus[1]);

  const importResult = path.match(/^\/api\/v1\/expenses\/imports\/([^/]+)\/result$/);
  if (method === "GET" && importResult) return handleImportResult(ctx, importResult[1]);

  const deleteMatch = path.match(/^\/api\/v1\/expenses\/([^/]+)$/);
  if (method === "DELETE" && deleteMatch) return handleDelete(ctx, deleteMatch[1]);

  const jobMatch = path.match(/^\/api\/v1\/jobs\/([^/]+)$/);
  if (method === "GET" && jobMatch) return handleJobProgress(ctx, jobMatch[1]);

  return null;
}
