import { useCallback, useMemo, useState } from "react";
import { useDispatch } from "react-redux";

import {
  EXPENSE_POLL_INTERVAL_MS,
  PREVIEW_PAGE_SIZE_OPTIONS,
} from "@/features/upload/config/uploadModes";
import { useBulkSaveJob } from "@/features/upload/hooks/upload/useBulkSaveJob";
import { useExcelImportFlow } from "@/features/upload/hooks/upload/useExcelImportFlow";
import { usePagedItems } from "@/features/upload/hooks/upload/usePagedItems";
import { runTrackedParse } from "@/features/upload/utils/trackedParse";
import { buildExcelFormData } from "@/features/upload/utils/excelFile";
import {
  applyExpenseFormValues,
  buildExpensePayload,
  duplicateExpenseEntry,
  filterExpenseEntries,
  getExpenseRowKey,
  prepareExpenseEntries,
} from "@/features/upload/utils/expenseRows";
import { expenseApi } from "@/infrastructure/api/expenseApi";
import { fetchExpensesAction } from "@/redux/expenses/expenses.actions";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

export function useExpenseUploadFlow({ targetId = "" }) {
  const dispatch = useDispatch();
  const { t } = useLanguage();
  const [entries, setEntries] = useState([]);
  const [search, setSearch] = useState("");
  const { progress, isSaving, run, reset: resetProgress } = useBulkSaveJob({
    pollIntervalMs: EXPENSE_POLL_INTERVAL_MS,
  });

  // Parsing runs as a server-side job so the dialog can show the real percentage.
  const parseFile = useCallback(
    (file, onProgress) =>
      runTrackedParse({
        startJob: () => expenseApi.uploadTracked(buildExcelFormData(file), targetId),
        pollProgress: (jobId) => expenseApi.pollUploadProgress(jobId),
        fetchResult: (jobId) => expenseApi.fetchUploadResult(jobId),
        onProgress,
      }),
    [targetId],
  );

  const handleParsed = useCallback(
    (rows) => {
      setEntries(prepareExpenseEntries(rows));
      setSearch("");
      resetProgress();
    },
    [resetProgress],
  );

  const excel = useExcelImportFlow({ parseFile, onParsed: handleParsed });

  const visibleEntries = useMemo(() => filterExpenseEntries(entries, search), [entries, search]);
  const paging = usePagedItems(visibleEntries, { initialPageSize: PREVIEW_PAGE_SIZE_OPTIONS[0] });
  const { setPage } = paging;

  const changeSearch = useCallback(
    (value) => {
      setSearch(value);
      setPage(1);
    },
    [setPage],
  );

  const updateEntry = useCallback((rowKey, values) => {
    setEntries((current) =>
      current.map((entry) =>
        getExpenseRowKey(entry) === rowKey ? applyExpenseFormValues(entry, values) : entry,
      ),
    );
  }, []);

  const deleteEntry = useCallback((rowKey) => {
    setEntries((current) => current.filter((entry) => getExpenseRowKey(entry) !== rowKey));
  }, []);

  // Inserts the copy directly after its source so it appears next to the original.
  const duplicateEntry = useCallback((rowKey) => {
    setEntries((current) => {
      const index = current.findIndex((entry) => getExpenseRowKey(entry) === rowKey);
      if (index < 0) return current;
      const copy = duplicateExpenseEntry(current[index]);
      return [...current.slice(0, index + 1), copy, ...current.slice(index + 1)];
    });
  }, []);

  const save = useCallback(async () => {
    if (entries.length === 0) {
      return { success: false, message: t("upload.errors.nothingToSave") };
    }
    const payload = buildExpensePayload(entries);
    const result = await run({
      startJob: () => expenseApi.createMultipleTracked(payload, targetId),
      pollProgress: (jobId) => expenseApi.pollSaveProgress(jobId),
    });
    if (result.success) {
      dispatch(fetchExpensesAction());
      setEntries([]);
      setSearch("");
      resetProgress();
    }
    return result;
  }, [entries, run, targetId, dispatch, resetProgress, t]);

  const cancel = useCallback(() => {
    setEntries([]);
    setSearch("");
    resetProgress();
  }, [resetProgress]);

  return {
    excel,
    entries,
    search,
    changeSearch,
    paging,
    visibleCount: visibleEntries.length,
    progress,
    isSaving,
    updateEntry,
    deleteEntry,
    duplicateEntry,
    save,
    cancel,
  };
}
