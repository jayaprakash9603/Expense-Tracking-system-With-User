import { useCallback, useMemo, useState } from "react";
import { useDispatch } from "react-redux";

import { PREVIEW_PAGE_SIZE_OPTIONS } from "@/features/upload/config/uploadModes";
import { useBulkSaveJob } from "@/features/upload/hooks/upload/useBulkSaveJob";
import { useExcelImportFlow } from "@/features/upload/hooks/upload/useExcelImportFlow";
import { usePagedItems } from "@/features/upload/hooks/upload/usePagedItems";
import {
  applyBudgetEdit,
  buildBudgetPayload,
  filterBudgetRows,
  hasInvalidBudgetRow,
  prepareBudgetRows,
  removeBudgetRow,
} from "@/features/upload/utils/budgetRows";
import { buildExcelFormData } from "@/features/upload/utils/excelFile";
import { budgetApi } from "@/infrastructure/api/budgetApi";
import { jobApi } from "@/infrastructure/api/jobApi";
import { fetchBudgetsAction } from "@/redux/budgets/budgets.actions";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

export function useBudgetUploadFlow({ targetId = "" }) {
  const dispatch = useDispatch();
  const { t } = useLanguage();
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [skippedRows, setSkippedRows] = useState(0);
  const { progress, isSaving, run, reset: resetProgress } = useBulkSaveJob();

  const parseFile = useCallback(
    async (file) => {
      const { data, error } = await budgetApi.importExcelV1(buildExcelFormData(file), targetId);
      if (error) return { data: null, error };
      setSkippedRows(Number(data?.skippedRows) || 0);
      return { data: data?.budgets ?? [], error: null };
    },
    [targetId],
  );

  const handleParsed = useCallback(
    (list) => {
      setRows(prepareBudgetRows(list));
      setSearch("");
      resetProgress();
    },
    [resetProgress],
  );

  const excel = useExcelImportFlow({ parseFile, onParsed: handleParsed });

  const visibleRows = useMemo(() => filterBudgetRows(rows, search), [rows, search]);
  const paging = usePagedItems(visibleRows, { initialPageSize: PREVIEW_PAGE_SIZE_OPTIONS[0] });
  const { setPage } = paging;

  const changeSearch = useCallback(
    (value) => {
      setSearch(value);
      setPage(1);
    },
    [setPage],
  );

  const updateRow = useCallback((rowId, values) => {
    setRows((current) => applyBudgetEdit(current, rowId, values));
  }, []);

  const deleteRow = useCallback((rowId) => {
    setRows((current) => removeBudgetRow(current, rowId));
  }, []);

  const save = useCallback(async () => {
    if (rows.length === 0) {
      return { success: false, message: t("upload.errors.nothingToSave") };
    }
    if (hasInvalidBudgetRow(rows)) {
      return { success: false, message: t("upload.errors.invalidBudgetRow") };
    }

    const result = await run({
      startJob: () => budgetApi.createMultipleV1(buildBudgetPayload(rows), targetId),
      pollProgress: (jobId) => jobApi.get(jobId),
    });
    if (result.success) {
      dispatch(fetchBudgetsAction());
      setRows([]);
      setSearch("");
      setSkippedRows(0);
      resetProgress();
    }
    return result;
  }, [rows, run, targetId, dispatch, resetProgress, t]);

  const cancel = useCallback(() => {
    setRows([]);
    setSearch("");
    setSkippedRows(0);
    resetProgress();
  }, [resetProgress]);

  return {
    excel,
    rows,
    search,
    changeSearch,
    paging,
    visibleCount: visibleRows.length,
    skippedRows,
    progress,
    isSaving,
    updateRow,
    deleteRow,
    save,
    cancel,
  };
}
