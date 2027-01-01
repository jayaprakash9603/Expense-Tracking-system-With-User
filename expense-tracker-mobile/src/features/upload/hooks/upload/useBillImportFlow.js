import { useCallback, useMemo, useState } from "react";
import { useDispatch } from "react-redux";

import {
  BILL_PAGE_SIZE,
  BILL_POLL_INTERVAL_MS,
  BILL_SORT_OPTIONS,
} from "@/features/upload/config/uploadModes";
import { useBulkSaveJob } from "@/features/upload/hooks/upload/useBulkSaveJob";
import { usePagedItems } from "@/features/upload/hooks/upload/usePagedItems";
import {
  filterAndSortBills,
  getBillCategories,
  sumBillAmounts,
} from "@/features/upload/utils/billImport";
import {
  buildExcelFormData,
  EXCEL_MAX_FILE_SIZE_MB,
  getExcelFileError,
} from "@/features/upload/utils/excelFile";
import { billApi } from "@/infrastructure/api/billApi";
import { jobApi } from "@/infrastructure/api/jobApi";
import { fetchBillsAction } from "@/redux/bills/bills.actions";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

const DEFAULT_SORT_KEY = BILL_SORT_OPTIONS[0].value;
const IDLE_FEEDBACK = { status: "idle", message: "" };

export function useBillImportFlow({ targetId = "" }) {
  const dispatch = useDispatch();
  const { t } = useLanguage();
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [bills, setBills] = useState([]);
  const [feedback, setFeedback] = useState(IDLE_FEEDBACK);
  const [isUploading, setUploading] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sortKey, setSortKey] = useState(DEFAULT_SORT_KEY);
  const { progress, isSaving, run, reset: resetProgress } = useBulkSaveJob({
    pollIntervalMs: BILL_POLL_INTERVAL_MS,
  });

  const visibleBills = useMemo(
    () => filterAndSortBills(bills, { search, category, sortKey }),
    [bills, search, category, sortKey],
  );
  const categories = useMemo(() => getBillCategories(bills), [bills]);
  const totalAmount = useMemo(() => sumBillAmounts(visibleBills), [visibleBills]);
  const paging = usePagedItems(visibleBills, { initialPageSize: BILL_PAGE_SIZE });
  const { setPage } = paging;

  const chooseFile = useCallback(
    (candidate) => {
      if (!candidate) return;
      const problem = getExcelFileError(candidate);
      if (problem) {
        setFile(null);
        setFileError(
          problem === "fileTooLarge"
            ? t("upload.errors.fileTooLarge", { size: EXCEL_MAX_FILE_SIZE_MB })
            : t("upload.errors.invalidFileType"),
        );
        return;
      }
      setFile(candidate);
      setFileError("");
    },
    [t],
  );

  const changeSearch = useCallback(
    (value) => {
      setSearch(value);
      setPage(1);
    },
    [setPage],
  );

  const changeCategory = useCallback(
    (value) => {
      setCategory(value);
      setPage(1);
    },
    [setPage],
  );

  const changeSort = useCallback(
    (value) => {
      setSortKey(value);
      setPage(1);
    },
    [setPage],
  );

  const uploadPreview = useCallback(async () => {
    if (!file) {
      setFileError(t("upload.errors.noFileSelected"));
      return;
    }

    setUploading(true);
    setBills([]);
    resetProgress();
    setFeedback({ status: "loading", message: t("upload.status.uploadingBills") });

    const { data, error } = await billApi.importExcelV1(buildExcelFormData(file), targetId);
    setUploading(false);

    if (error) {
      setFeedback({ status: "error", message: error.message || t("upload.status.uploadFailed") });
      return;
    }

    const parsed = Array.isArray(data?.bills) ? data.bills : [];
    if (parsed.length === 0) {
      setFeedback({ status: "error", message: t("upload.errors.noBills") });
      return;
    }

    const summary = t("upload.status.billsFound", { count: parsed.length });
    setBills(parsed);
    setSearch("");
    setCategory("");
    setFeedback({
      status: "success",
      message: data?.message ? `${data.message} - ${summary}` : summary,
    });
  }, [file, targetId, resetProgress, t]);

  const save = useCallback(async () => {
    if (bills.length === 0) {
      return { success: false, message: t("upload.errors.nothingToSave") };
    }
    const result = await run({
      startJob: () => billApi.createMultipleV1(bills, targetId),
      pollProgress: (jobId) => jobApi.get(jobId),
    });
    if (result.success) {
      // Clear the preview so a second tap cannot re-import the same bills.
      dispatch(fetchBillsAction());
      setBills([]);
      setSearch("");
      setCategory("");
    }
    return result;
  }, [bills, targetId, run, dispatch, t]);

  const removeFile = useCallback(() => {
    setFile(null);
    setFileError("");
  }, []);

  const resetAll = useCallback(() => {
    setFile(null);
    setFileError("");
    setBills([]);
    setFeedback(IDLE_FEEDBACK);
    setSearch("");
    setCategory("");
    setSortKey(DEFAULT_SORT_KEY);
    resetProgress();
  }, [resetProgress]);

  return {
    file,
    fileError,
    feedback,
    isUploading,
    bills,
    visibleBills,
    categories,
    totalAmount,
    search,
    changeSearch,
    category,
    changeCategory,
    sortKey,
    changeSort,
    paging,
    progress,
    isSaving,
    chooseFile,
    uploadPreview,
    save,
    removeFile,
    resetAll,
  };
}
