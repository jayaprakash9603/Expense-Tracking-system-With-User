import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
} from "react";
import { useSelector, useDispatch } from "react-redux";
import FileUploadModal from "../Fileupload/FileUploadModal";
import {
  TextField,
  Box,
  Alert,
  CircularProgress,
  Backdrop,
  IconButton,
  Switch,
} from "@mui/material";
import PreviewDataGrid from "../../components/PreviewDataGrid";
import {
  getExpensesAction,
  saveExpenses,
  startTrackedSaveExpenses,
  uploadCategoriesFile,
} from "../../Redux/Expenses/expense.action";
import ExpensesTable from "../../features/expenses/components/ExpensesTable";
import { useNavigate, useParams, useLocation } from "react-router";
import useFriendAccess from "../../features/friends/hooks/useFriendAccess";
import useRedirectIfReadOnly from "../../hooks/useRedirectIfReadOnly";
import PercentageLoader from "../../components/Loaders/PercentageLoader";
import PulseLoader from "../../components/Loaders/Loader"; // added
import { api, API_BASE_URL } from "../../config/api";
import { useTheme } from "../../hooks/useTheme";

const createClientId = () => {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `upload-${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const cloneExpenseEntry = (entry = {}) => ({
  ...entry,
  expense: { ...(entry?.expense || {}) },
});

const prepareUploadRows = (items = []) =>
  items.map((item) => {
    const cloned = cloneExpenseEntry(item || {});
    if (!cloned.id && !cloned.__clientId) {
      cloned.__clientId = createClientId();
    }
    return cloned;
  });

const resolveUploadRowId = (item) => item?.id ?? item?.__clientId;

const Upload = () => {
  const dispatch = useDispatch();
  const { colors } = useTheme();
  const [isModalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("expenses");
  const [uploadedData, setUploadedData] = useState([]);
  const [isTableVisible, setIsTableVisible] = useState(false);
  const [isCatTableVisible, setIsCatTableVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [categorySearchText, setCategorySearchText] = useState("");
  const [saveProgress, setSaveProgress] = useState(0);
  const [saveProcessed, setSaveProcessed] = useState(0);
  const [saveTotal, setSaveTotal] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [uploadedCategories, setUploadedCategories] = useState([]);
  const catFileInputRef = useRef(null);
  const navigate = useNavigate();

  const { friendId } = useParams();
  const location = useLocation();
  const { hasWriteAccess } = useFriendAccess(friendId);
  useRedirectIfReadOnly(friendId, {
    buildFriendPath: (fid) => `/friends/expenses/${fid}`,
    selfPath: "/friends/expenses",
    defaultPath: "/friends/expenses",
  });

  // Determine which upload action to show based on route
  const currentPath = (location?.pathname || "").toLowerCase();
  const showExpensesUploadBtn = currentPath.includes("expenses");
  const showCategoriesUploadBtn = currentPath.includes("categories");
  const showPaymentMethodsUploadBtn =
    currentPath.includes("payment") || currentPath.includes("payment-method");
  const showBudgetsUploadBtn = currentPath.includes("budget");

  const {
    success = false,
    data = [],
    error = null,
  } = useSelector((state) => state.fileUpload || {});

  const openModal = (mode = "expenses") => {
    if (!hasWriteAccess) return; // safety
    setModalMode(mode);
    setModalOpen(true);
    setIsLoading(false);
    setUploadProgress(0);
    setLoadingMessage("");
  };

  const closeModal = () => {
    setModalOpen(false);
    setIsLoading(false);
    setUploadProgress(0);
    setLoadingMessage("");
  };

  const hideTable = () => {
    setIsTableVisible(false);
    setUploadedData([]);
    setSearchText("");
  };

  const hideCategoryTable = () => {
    setIsCatTableVisible(false);
    setUploadedCategories([]);
    setCategorySearchText("");
  };

  const handleUploadRowUpdate = useCallback((rowId, updatedRow) => {
    if (!rowId) return;
    setUploadedData((prev) =>
      prev.map((item) => {
        if (resolveUploadRowId(item) !== rowId) {
          return item;
        }
        const next = cloneExpenseEntry(item);
        Object.entries(updatedRow || {}).forEach(([key, value]) => {
          if (["expenseId", "actions", "id"].includes(key)) {
            return;
          }
          if (key === "date") {
            next.date = value;
          } else if (key in next.expense) {
            next.expense[key] = value;
          }
        });
        return next;
      }),
    );
  }, []);

  const handleUploadRowDelete = useCallback((rowId) => {
    if (!rowId) return;
    setUploadedData((prev) =>
      prev.filter((item) => resolveUploadRowId(item) !== rowId),
    );
  }, []);

  const handleUploadRowCopy = useCallback((rowId) => {
    if (!rowId) return;
    setUploadedData((prev) => {
      const source = prev.find((item) => resolveUploadRowId(item) === rowId);
      if (!source) return prev;
      const clone = cloneExpenseEntry(source);
      clone.__clientId = createClientId();
      delete clone.id;
      return [...prev, clone];
    });
  }, []);

  const handleSave = async () => {
    if (!hasWriteAccess) return; // safety
    setIsLoading(true);
    setLoadingMessage("Saving expenses...");
    setSaveProgress(0);
    setSaveProcessed(0);
    setSaveTotal(uploadedData?.length || 0);

    try {
      const payload = uploadedData.map(({ __clientId, ...rest }) => rest);
      const jobId = await dispatch(startTrackedSaveExpenses(payload, friendId));

      // Polling loop
      const poll = async () => {
        try {
          const res = await api.get(
            `/api/expenses/add-multiple/progress/${jobId}`,
          );
          // Support either direct payload or wrapped under `data`
          const payload = res?.data?.data ?? res?.data ?? {};
          const percent =
            typeof payload.percent === "number"
              ? payload.percent
              : typeof payload.percentage === "number"
                ? payload.percentage
                : 0;
          const processed = payload.processed ?? payload.completed ?? 0;
          const total = payload.total ?? payload.count ?? 0;
          const status = payload.status ?? payload.state ?? "RUNNING";

          setSaveProgress(Math.max(0, Math.min(100, Number(percent) || 0)));
          setSaveProcessed(Number(processed) || 0);
          setSaveTotal(Number(total) || 0);

          if (status === "COMPLETED") {
            setIsLoading(false);
            setLoadingMessage("");
            // Refresh list
            dispatch(getExpensesAction("desc", friendId));
            friendId
              ? navigate(`/friends/expenses/${friendId}`)
              : navigate("/expenses");
            return;
          }
          if (status === "FAILED") {
            setIsLoading(false);
            setLoadingMessage("Failed to save expenses.");
            return;
          }
          // keep polling
          setTimeout(poll, 750);
        } catch (e) {
          // backoff and retry a few times if wanted; keep simple
          setTimeout(poll, 1500);
        }
      };
      poll();
    } catch (e) {
      setIsLoading(false);
      setLoadingMessage("Failed to start save.");
    }
  };

  const handleUploadStart = () => {
    if (!hasWriteAccess) return; // safety
    setIsLoading(true);
    setUploadProgress(0);
    setLoadingMessage("Processing file...");

    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90; // Stop at 90% until actual upload completes
        }
        return prev + 5;
      });
    }, 1000);
  };

  const openCategoryFilePicker = () =>
    hasWriteAccess && openModal("categories");

  useEffect(() => {
    if (success && data?.length) {
      console.log("Uploaded data:", data);
      setUploadedData(prepareUploadRows(data));
      setIsTableVisible(true);
      setIsLoading(false);
      setUploadProgress(100);
      setLoadingMessage("");
      dispatch(getExpensesAction("desc", friendId));
    }
    if (error) {
      setIsLoading(false);
      setUploadProgress(0);
      setLoadingMessage("");
    }
  }, [success, data, error, dispatch]);

  const filteredExpenses = useMemo(() => {
    if (!searchText) return uploadedData;
    const filtered = uploadedData.filter(
      (item) =>
        item?.expense?.expenseName &&
        item.expense.expenseName
          .toLowerCase()
          .includes(searchText.toLowerCase()),
    );
    console.log("Filtered expenses:", filtered);
    return filtered;
  }, [uploadedData, searchText]);

  const filteredCategories = useMemo(() => {
    if (!categorySearchText) return uploadedCategories;
    return uploadedCategories.filter((c) =>
      (c?.name || "").toLowerCase().includes(categorySearchText.toLowerCase()),
    );
  }, [uploadedCategories, categorySearchText]);

  // Fallback: if expenses already exist in redux slice (e.g., returning to page) auto-show table.
  useEffect(() => {
    if (
      !isTableVisible &&
      !uploadedData.length &&
      Array.isArray(data) &&
      data.length
    ) {
      setUploadedData(prepareUploadRows(data));
      setIsTableVisible(true);
    }
  }, [data, isTableVisible, uploadedData.length]);

  // (Manual redirect effect removed; handled by generic hook)

  return (
    <>
      <div style={{ backgroundColor: "var(--color-primary-bg)" }}>
        <div
          className="flex lg:w-[calc(100vw-370px)] flex-col justify-between sm:w-full"
          style={{
            height: "auto",
            minHeight: "calc(100vh - 100px)",
            backgroundColor: "var(--color-secondary-bg)",
            borderRadius: "8px",
            boxShadow: "rgba(0, 0, 0, 0.08) 0px 0px 0px",
            border: "1px solid var(--color-border-color)",
            opacity: 1,
            position: "relative",
            marginRight: "20px",
            padding: "16px",
          }}
        >
          {/* Back button - same behaviour as Bill component */}
          <div style={{ position: "absolute", top: 16, left: 16, zIndex: 10 }}>
            <IconButton
              sx={{
                color: "#14b8a6",
                backgroundColor: "var(--color-primary-bg)",
                "&:hover": {
                  backgroundColor: "var(--color-hover-bg)",
                },
                zIndex: 10,
              }}
              onClick={() =>
                friendId && friendId !== "undefined"
                  ? navigate(`/friends/expenses/${friendId}`)
                  : navigate("/expenses")
              }
              aria-label="Back"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M15 18L9 12L15 6"
                  stroke="#14b8a6"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </IconButton>
          </div>
          {error && (
            <Alert
              severity="error"
              sx={{
                mb: 2,
                backgroundColor: "rgba(244, 67, 54, 0.12)",
                border: "1px solid rgba(244, 67, 54, 0.3)",
                color: "#fff",
                "& .MuiAlert-icon": {
                  color: "#f44336",
                },
              }}
            >
              {error || "Failed to upload file. Please try again."}
            </Alert>
          )}

          {uploadedData.length > 0 ? (
            <div className="relative mt-[50px]">
              <ExpensesTable
                expenses={filteredExpenses}
                isUploadPreview
                onUploadRowUpdate={handleUploadRowUpdate}
                onUploadRowDelete={handleUploadRowDelete}
                onUploadRowCopy={handleUploadRowCopy}
                disableActions={{ edit: true }}
              />

              {hasWriteAccess && (
                <div className="flex flex-col sm:flex-row justify-between gap-2 mt-[10px]">
                  <button
                    style={{
                      backgroundColor: "#dc2626",
                      color: "#ffffff",
                      padding: "0.25rem 0.75rem",
                      borderRadius: "0.375rem",
                      border: "none",
                      cursor: "pointer",
                      zIndex: 10,
                    }}
                    onMouseEnter={(e) =>
                      (e.target.style.backgroundColor = "#b91c1c")
                    }
                    onMouseLeave={(e) =>
                      (e.target.style.backgroundColor = "#dc2626")
                    }
                    onClick={hideTable}
                    title="Close Table"
                  >
                    Cancel
                  </button>
                  <button
                    style={{
                      backgroundColor: "#2563eb",
                      color: "#ffffff",
                      padding: "0.25rem 0.75rem",
                      borderRadius: "0.375rem",
                      border: "none",
                      cursor: isLoading ? "not-allowed" : "pointer",
                      opacity: isLoading ? 0.6 : 1,
                      zIndex: 10,
                    }}
                    onMouseEnter={(e) =>
                      !isLoading && (e.target.style.backgroundColor = "#1d4ed8")
                    }
                    onMouseLeave={(e) =>
                      !isLoading && (e.target.style.backgroundColor = "#2563eb")
                    }
                    onClick={handleSave}
                    disabled={isLoading}
                  >
                    {isLoading ? "Saving..." : "Save"}
                  </button>
                </div>
              )}
            </div>
          ) : isCatTableVisible && uploadedCategories.length > 0 ? (
            <PreviewDataGrid
              rows={filteredCategories || []}
              columns={[
                {
                  field: "displayId",
                  headerName: "ID",
                  width: 90,
                  valueGetter: (value, row, column, apiRef) => {
                    const fn =
                      apiRef?.current?.getRowIndexRelativeToVisibleRows ||
                      apiRef?.current?.getRowIndex;
                    const idx = typeof fn === "function" ? fn(row?.id) : 0;
                    return (typeof idx === "number" ? idx : 0) + 1;
                  },
                  sortable: false,
                },
                {
                  field: "name",
                  headerName: "Name",
                  flex: 1,
                  minWidth: 140,
                  editable: true,
                },
                {
                  field: "color",
                  headerName: "Color",
                  flex: 1,
                  minWidth: 140,
                  editable: true,
                  renderCell: (params) => (
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 8 }}
                    >
                      <span
                        style={{
                          width: 14,
                          height: 14,
                          borderRadius: 3,
                          background: params.value || "#999",
                          border: "1px solid #444",
                          display: "inline-block",
                        }}
                      />
                      <span>{params.value || ""}</span>
                    </div>
                  ),
                },
                {
                  field: "icon",
                  headerName: "Icon",
                  width: 110,
                  minWidth: 100,
                  editable: true,
                },
                {
                  field: "description",
                  headerName: "Description",
                  flex: 2,
                  minWidth: 280,
                  editable: true,
                },

                {
                  field: "global",
                  headerName: "Global",
                  width: 140,
                  renderCell: (params) => {
                    const checked = !!(
                      params.row?.global ?? params.row?.isGlobal
                    );
                    return (
                      <Switch
                        size="small"
                        checked={checked}
                        onChange={(e) => {
                          const value = e.target.checked;
                          setUploadedCategories((prev) =>
                            (prev || []).map((c) =>
                              c.id === params.row.id
                                ? { ...c, global: value, isGlobal: value }
                                : c,
                            ),
                          );
                        }}
                        inputProps={{ "aria-label": "Toggle Global" }}
                      />
                    );
                  },
                  sortable: false,
                },
              ]}
              onCancel={hideCategoryTable}
              onSave={null}
              saveDisabled
              saveLabel="Save (coming soon)"
              height={700}
              marginTop={50}
              onCellEditCommit={(params) => {
                const { id, field, value } = params || {};
                if (!id || !field) return;
                setUploadedCategories((prev) =>
                  (prev || []).map((c) =>
                    c.id === id ? { ...c, [field]: value } : c,
                  ),
                );
              }}
            />
          ) : (
            <div className="flex justify-center items-center h-full">
              <div className="relative w-full h-[60vh] sm:h-[80vh]">
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                  {hasWriteAccess && (
                    <div className="flex flex-col gap-3 items-center">
                      {/* If no specific segment (expenses/categories/payments/budgets) present, show all four */}
                      {!showExpensesUploadBtn &&
                        !showCategoriesUploadBtn &&
                        !showPaymentMethodsUploadBtn &&
                        !showBudgetsUploadBtn && (
                          <>
                            <button
                              style={{
                                backgroundColor: "#2563eb",
                                color: "#ffffff",
                                padding: "0.75rem 1.5rem",
                                borderRadius: "0.5rem",
                                fontSize: "1.125rem",
                                border: "none",
                                cursor: "pointer",
                              }}
                              onMouseEnter={(e) =>
                                (e.target.style.backgroundColor = "#1d4ed8")
                              }
                              onMouseLeave={(e) =>
                                (e.target.style.backgroundColor = "#2563eb")
                              }
                              onClick={openModal}
                            >
                              Upload Expenses
                            </button>
                            <button
                              style={{
                                backgroundColor: "#059669",
                                color: "#ffffff",
                                padding: "0.75rem 1.5rem",
                                borderRadius: "0.5rem",
                                fontSize: "1.125rem",
                                border: "none",
                                cursor: "pointer",
                              }}
                              onMouseEnter={(e) =>
                                (e.target.style.backgroundColor = "#047857")
                              }
                              onMouseLeave={(e) =>
                                (e.target.style.backgroundColor = "#059669")
                              }
                              onClick={openCategoryFilePicker}
                            >
                              Upload Categories
                            </button>
                            <button
                              style={{
                                backgroundColor: "#4f46e5",
                                color: "#ffffff",
                                padding: "0.75rem 1.5rem",
                                borderRadius: "0.5rem",
                                fontSize: "1.125rem",
                                border: "none",
                                cursor: "pointer",
                              }}
                              onMouseEnter={(e) =>
                                (e.target.style.backgroundColor = "#4338ca")
                              }
                              onMouseLeave={(e) =>
                                (e.target.style.backgroundColor = "#4f46e5")
                              }
                              disabled title="Coming soon"
                            >
                              Upload Payment Methods (Coming soon)
                            </button>
                            <button
                              style={{
                                backgroundColor: "#c026d3",
                                color: "#ffffff",
                                padding: "0.75rem 1.5rem",
                                borderRadius: "0.5rem",
                                fontSize: "1.125rem",
                                border: "none",
                                cursor: "pointer",
                              }}
                              onMouseEnter={(e) =>
                                (e.target.style.backgroundColor = "#a21caf")
                              }
                              onMouseLeave={(e) =>
                                (e.target.style.backgroundColor = "#c026d3")
                              }
                              disabled title="Coming soon"
                            >
                              Upload Budgets (Coming soon)
                            </button>
                          </>
                        )}
                      {showExpensesUploadBtn && (
                        <button
                          style={{
                            backgroundColor: "#2563eb",
                            color: "#ffffff",
                            padding: "0.75rem 1.5rem",
                            borderRadius: "0.5rem",
                            fontSize: "1.125rem",
                            border: "none",
                            cursor: "pointer",
                          }}
                          onMouseEnter={(e) =>
                            (e.target.style.backgroundColor = "#1d4ed8")
                          }
                          onMouseLeave={(e) =>
                            (e.target.style.backgroundColor = "#2563eb")
                          }
                          onClick={openModal}
                        >
                          Upload Expenses
                        </button>
                      )}
                      {showCategoriesUploadBtn && (
                        <button
                          style={{
                            backgroundColor: "#059669",
                            color: "#ffffff",
                            padding: "0.75rem 1.5rem",
                            borderRadius: "0.5rem",
                            fontSize: "1.125rem",
                            border: "none",
                            cursor: "pointer",
                          }}
                          onMouseEnter={(e) =>
                            (e.target.style.backgroundColor = "#047857")
                          }
                          onMouseLeave={(e) =>
                            (e.target.style.backgroundColor = "#059669")
                          }
                          onClick={openCategoryFilePicker}
                        >
                          Upload Categories
                        </button>
                      )}
                      {showPaymentMethodsUploadBtn &&
                        !showExpensesUploadBtn &&
                        !showCategoriesUploadBtn &&
                        !showBudgetsUploadBtn && (
                          <button
                            style={{
                              backgroundColor: "#4f46e5",
                              color: "#ffffff",
                              padding: "0.75rem 1.5rem",
                              borderRadius: "0.5rem",
                              fontSize: "1.125rem",
                              border: "none",
                              cursor: "pointer",
                            }}
                            onMouseEnter={(e) =>
                              (e.target.style.backgroundColor = "#4338ca")
                            }
                            onMouseLeave={(e) =>
                              (e.target.style.backgroundColor = "#4f46e5")
                            }
                            disabled title="Coming soon"
                          >
                            Upload Payment Methods (Coming soon)
                          </button>
                        )}
                      {showBudgetsUploadBtn &&
                        !showExpensesUploadBtn &&
                        !showCategoriesUploadBtn &&
                        !showPaymentMethodsUploadBtn && (
                          <button
                            style={{
                              backgroundColor: "#c026d3",
                              color: "#ffffff",
                              padding: "0.75rem 1.5rem",
                              borderRadius: "0.5rem",
                              fontSize: "1.125rem",
                              border: "none",
                              cursor: "pointer",
                            }}
                            onMouseEnter={(e) =>
                              (e.target.style.backgroundColor = "#a21caf")
                            }
                            onMouseLeave={(e) =>
                              (e.target.style.backgroundColor = "#c026d3")
                            }
                            disabled title="Coming soon"
                          >
                            Upload Budgets (Coming soon)
                          </button>
                        )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <FileUploadModal
            isOpen={isModalOpen}
            onClose={closeModal}
            onUploadStart={handleUploadStart}
            mode={modalMode}
            onSuccess={(cats) => {
              const list = Array.isArray(cats) ? cats : [];
              setUploadedCategories(list);
              setIsCatTableVisible(true);
              setIsLoading(false);
              setUploadProgress(100);
              setLoadingMessage("");
            }}
          />
        </div>
      </div>

      {/* Full Screen Loading Overlay */}

      <Backdrop
        sx={{
          color: "#fff",
          zIndex: (theme) => theme.zIndex.drawer + 1400,
          backgroundColor: `${colors.primary_bg}dd`,
          backdropFilter: "blur(8px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: 2,
        }}
        open={isLoading}
        role="alert"
        aria-live="assertive"
        aria-label={loadingMessage || "Processing"}
      >
        {/* Show pulse loader for file upload phase (before table visible); show percentage only during save */}
        {uploadedData.length === 0 ? (
          <PulseLoader message={loadingMessage || "Processing file..."} />
        ) : (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 3,
              textAlign: "center",
              width: "100%",
              maxWidth: 420,
              mx: "auto",
            }}
          >
            <PercentageLoader
              percentage={saveProgress}
              size="xl"
              showPercentage={true}
              processed={saveProcessed}
              total={saveTotal}
              message={
                loadingMessage || "Please wait while we process your request..."
              }
            />
          </Box>
        )}
      </Backdrop>
    </>
  );
};

export default Upload;
