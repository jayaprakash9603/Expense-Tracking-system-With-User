import { useCallback, useMemo, useState } from "react";
import { useDispatch } from "react-redux";

import { PREVIEW_PAGE_SIZE_OPTIONS } from "@/features/upload/config/uploadModes";
import { useBulkSaveJob } from "@/features/upload/hooks/upload/useBulkSaveJob";
import { useExcelImportFlow } from "@/features/upload/hooks/upload/useExcelImportFlow";
import { usePagedItems } from "@/features/upload/hooks/upload/usePagedItems";
import { buildExcelFormData } from "@/features/upload/utils/excelFile";
import {
  applyPaymentEdit,
  buildPaymentPayload,
  filterPaymentRows,
  hasBlankPaymentName,
  preparePaymentRows,
  removePaymentRow,
} from "@/features/upload/utils/paymentRows";
import { paymentMethodApi } from "@/infrastructure/api/paymentMethodApi";
import { jobApi } from "@/infrastructure/api/jobApi";
import { fetchPaymentMethodsAction } from "@/redux/paymentMethods/paymentMethods.actions";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

export function usePaymentUploadFlow({ targetId = "" }) {
  const dispatch = useDispatch();
  const { t } = useLanguage();
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [skippedRows, setSkippedRows] = useState(0);
  const { progress, isSaving, run, reset: resetProgress } = useBulkSaveJob();

  const parseFile = useCallback(
    async (file) => {
      const { data, error } = await paymentMethodApi.importExcelV1(buildExcelFormData(file), targetId);
      if (error) return { data: null, error };
      setSkippedRows(Number(data?.skippedRows) || 0);
      return { data: data?.paymentMethods ?? [], error: null };
    },
    [targetId],
  );

  const handleParsed = useCallback(
    (list) => {
      setRows(preparePaymentRows(list));
      setSearch("");
      resetProgress();
    },
    [resetProgress],
  );

  const excel = useExcelImportFlow({ parseFile, onParsed: handleParsed });

  const visibleRows = useMemo(() => filterPaymentRows(rows, search), [rows, search]);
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
    setRows((current) => applyPaymentEdit(current, rowId, values));
  }, []);

  const deleteRow = useCallback((rowId) => {
    setRows((current) => removePaymentRow(current, rowId));
  }, []);

  const save = useCallback(async () => {
    if (rows.length === 0) {
      return { success: false, message: t("upload.errors.nothingToSave") };
    }
    if (hasBlankPaymentName(rows)) {
      return { success: false, message: t("upload.errors.nameRequired") };
    }

    const result = await run({
      startJob: () => paymentMethodApi.createMultipleV1(buildPaymentPayload(rows), targetId),
      pollProgress: (jobId) => jobApi.get(jobId),
    });
    if (result.success) {
      dispatch(fetchPaymentMethodsAction(targetId));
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
