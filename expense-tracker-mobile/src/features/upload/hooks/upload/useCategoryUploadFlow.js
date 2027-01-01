import { useCallback, useMemo, useState } from "react";
import { useDispatch } from "react-redux";

import { PREVIEW_PAGE_SIZE_OPTIONS } from "@/features/upload/config/uploadModes";
import { useExcelImportFlow } from "@/features/upload/hooks/upload/useExcelImportFlow";
import { usePagedItems } from "@/features/upload/hooks/upload/usePagedItems";
import {
  applyCategoryEdit,
  buildCategoryPayload,
  filterCategoryRows,
  hasBlankCategoryName,
  prepareCategoryRows,
  removeCategoryRow,
} from "@/features/upload/utils/categoryRows";
import { buildExcelFormData } from "@/features/upload/utils/excelFile";
import { categoryApi } from "@/infrastructure/api/categoryApi";
import { expenseApi } from "@/infrastructure/api/expenseApi";
import { fetchCategoriesAction } from "@/redux/categories/categories.slice";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

export function useCategoryUploadFlow({ targetId = "" }) {
  const dispatch = useDispatch();
  const { t } = useLanguage();
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [isSaving, setSaving] = useState(false);

  const parseFile = useCallback(
    (file) => expenseApi.uploadCategories(buildExcelFormData(file), targetId),
    [targetId],
  );

  const handleParsed = useCallback((list) => {
    setRows(prepareCategoryRows(list));
    setSearch("");
  }, []);

  const excel = useExcelImportFlow({ parseFile, onParsed: handleParsed });

  const visibleRows = useMemo(() => filterCategoryRows(rows, search), [rows, search]);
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
    setRows((current) => applyCategoryEdit(current, rowId, values));
  }, []);

  const deleteRow = useCallback((rowId) => {
    setRows((current) => removeCategoryRow(current, rowId));
  }, []);

  const save = useCallback(async () => {
    if (rows.length === 0) {
      return { success: false, message: t("upload.errors.nothingToSave") };
    }
    if (hasBlankCategoryName(rows)) {
      return { success: false, message: t("upload.errors.nameRequired") };
    }

    setSaving(true);
    const { error } = await categoryApi.createMultiple(buildCategoryPayload(rows), targetId);
    setSaving(false);

    if (error) {
      return { success: false, message: error.message || t("upload.status.saveFailed") };
    }
    dispatch(fetchCategoriesAction());
    setRows([]);
    setSearch("");
    return { success: true };
  }, [rows, targetId, dispatch, t]);

  const cancel = useCallback(() => {
    setRows([]);
    setSearch("");
  }, []);

  return {
    excel,
    rows,
    search,
    changeSearch,
    paging,
    visibleCount: visibleRows.length,
    isSaving,
    updateRow,
    deleteRow,
    save,
    cancel,
  };
}
