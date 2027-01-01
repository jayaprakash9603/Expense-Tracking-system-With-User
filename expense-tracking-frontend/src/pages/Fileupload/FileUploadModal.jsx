import React, { useEffect, useState } from "react";
import {
  FaFilePdf,
  FaFileWord,
  FaFileExcel,
  FaFileImage,
  FaFileArchive,
  FaFileAlt,
  FaTimes,
  FaFilePowerpoint,
} from "react-icons/fa";
import { Button } from "@mui/material";
import {
  resetUploadState,
  uploadFile,
  uploadCategoriesFile,
} from "../../Redux/Expenses/expense.action";
import { useDispatch, useSelector } from "react-redux";
import { useTheme } from "../../hooks/useTheme";
import Loader from "../../components/Loaders/Loader";
import Modal from "../../shared/ui/overlays/Modal";
import { useParams } from "react-router";

// Budget and payment-method imports have no server endpoint yet. They must never be sent to the expense upload.
const COMING_SOON_MODES = ["budgets", "payment-methods"];

const FileUploadModal = ({
  isOpen,
  onClose,
  mode = "expenses",
  onUploadStart,
  onSuccess,
}) => {
  const { colors } = useTheme();
  const [files, setFiles] = useState([]);
  const [progress, setProgress] = useState({});
  const [loading, setLoading] = useState(false);
  const [popupOpen, setPopupOpen] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");
  const uploadState = useSelector((state) => state.fileUpload);
  const dispatch = useDispatch();

  const { friendId } = useParams();

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    handleFiles(selectedFiles);
    e.target.value = "";
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const droppedFiles = Array.from(e.dataTransfer.files);
    handleFiles(droppedFiles);
  };

  const handleFiles = (newFiles) => {
    const file = newFiles[0];
    const allowedExtensions = ["xls", "xlsx"];
    const fileExtension = file.name.split(".").pop().toLowerCase();

    if (!allowedExtensions.includes(fileExtension)) {
      setPopupMessage("You can only upload Excel files.");
      setPopupOpen(true);
      return;
    }

    setFiles([file]);

    const progressBar = {};
    progressBar[file.name] = 0;
    setProgress(progressBar);

    const interval = setInterval(() => {
      setProgress((prev) => {
        const updated = { ...prev };
        if (updated[file.name] < 100) {
          updated[file.name] += 10;
          return updated;
        } else {
          clearInterval(interval);
          return updated;
        }
      });
    }, 300);
  };

  const handleUploadClick = async () => {
    if (COMING_SOON_MODES.includes(mode)) {
      alert("Coming soon: budget and payment method uploads are not available yet.");
      return;
    }
    if (!files.length) {
      alert("Please select a file.");
      return;
    }
    setLoading(true);
    // Trigger parent progress overlay if provided
    if (typeof onUploadStart === "function") {
      onUploadStart();
    }
    if (mode === "categories") {
      try {
        const data = await dispatch(uploadCategoriesFile(files[0], friendId));
        // Notify parent with parsed categories
        if (typeof onSuccess === "function") {
          onSuccess(data);
        }
        setLoading(false);
        setFiles([]);
        setProgress({});
        onClose();
      } catch (e) {
        alert("Upload failed: " + (e?.response?.data?.message || e.message));
        setLoading(false);
      }
    } else {
      // default expenses path (existing behavior)
      dispatch(uploadFile(files[0], friendId));
    }
  };

  useEffect(() => {
    if (mode === "categories") return; // categories handled inline
    if (uploadState.success) {
      alert("Upload successful!");
      setLoading(false);
      setFiles([]);
      setProgress({});
      dispatch(resetUploadState());
      onClose();
    } else if (uploadState.error) {
      alert("Upload failed: " + uploadState.error);
      setLoading(false);
    }
  }, [uploadState, dispatch, onClose, mode]);

  const handleRemoveFile = () => {
    setFiles([]);
    setProgress({});
  };

  const getFileIcon = (file) => {
    const ext = file.name.split(".").pop().toLowerCase();
    const iconMap = {
      pdf: <FaFilePdf />,
      doc: <FaFileWord />,
      docx: <FaFileWord />,
      xls: <FaFileExcel />,
      xlsx: <FaFileExcel />,
      ppt: <FaFilePowerpoint />,
      pptx: <FaFilePowerpoint />,
      jpg: <FaFileImage />,
      jpeg: <FaFileImage />,
      png: <FaFileImage />,
      gif: <FaFileImage />,
      zip: <FaFileArchive />,
      rar: <FaFileArchive />,
      txt: <FaFileAlt />,
    };
    return iconMap[ext] || <FaFileAlt />;
  };

  const handleClose = () => {
    onClose();
    setFiles([]);
    setProgress({});
  };

  return (
    isOpen && (
      <div
        className="fixed inset-0 flex justify-center items-center z-50 p-4 sm:p-2"
        style={{
          backgroundColor: `${colors.primary_bg}99`,
        }}
      >
        <div
          className="rounded-lg w-full max-w-2xl shadow-xl relative p-6 sm:p-4"
          style={{
            backgroundColor: "var(--color-primary-bg)",
            color: "var(--color-primary-text)",
          }}
        >
          {/* Close Button */}
          <div className="flex justify-end">
            <button
              onClick={handleClose}
              className="hover:opacity-80 transition-opacity"
              style={{ color: "var(--color-secondary-text)" }}
            >
              <FaTimes className="text-2xl" />
            </button>
          </div>

          {/* Upload Area */}
          <label
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            className="block mt-4 p-6 m-[30px] border-2 rounded-lg text-center cursor-pointer transition"
            style={{
              borderColor: colors.primary_accent,
              backgroundColor: colors.tertiary_bg,
            }}
          >
            <input type="file" className="hidden" onChange={handleFileChange} />
            <div>
              <i
                className="fas fa-cloud-upload-alt text-4xl mb-3"
                style={{ color: "var(--color-primary-accent)" }}
              ></i>
              <p
                className="text-lg font-medium mb-1"
                style={{ color: "var(--color-primary-text)" }}
              >
                Drag & drop file here
              </p>
              <p className="text-sm" style={{ color: "var(--color-secondary-text)" }}>
                or click to browse
              </p>
            </div>
          </label>

          {/* File List */}
          {files.length > 0 && (
            <div className="mt-6">
              {files.map((file) => (
                <div
                  key={file.name}
                  className="flex items-center justify-between p-3 border rounded-md mb-2 mx-auto"
                  style={{
                    maxWidth: "calc(100% - 60px)",
                    backgroundColor: colors.tertiary_bg,
                    borderColor: "var(--color-border-color)",
                  }}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="text-xl"
                      style={{ color: "var(--color-primary-accent)" }}
                    >
                      {getFileIcon(file)}
                    </span>
                    <span
                      className="truncate max-w-full sm:max-w-full"
                      style={{ color: "var(--color-primary-text)" }}
                    >
                      {file.name}
                    </span>
                  </div>
                  <FaTimes
                    onClick={handleRemoveFile}
                    className="text-red-500 hover:text-red-600 cursor-pointer text-xl"
                  />
                </div>
              ))}
            </div>
          )}

          {loading && <Loader />}

          {/* Upload Button */}
          <div className="flex justify-center mt-6">
            <Button
              onClick={handleUploadClick}
              variant="contained"
              disabled={loading}
              sx={{
                backgroundColor: colors.primary_accent,
                color: colors.button_text,
                fontWeight: "bold",
                "&:hover": {
                  backgroundColor: colors.primary_accent,
                  opacity: 0.9,
                },
                "&.Mui-disabled": {
                  backgroundColor: colors.tertiary_bg,
                  color: "var(--color-secondary-text)",
                  opacity: 0.6,
                },
              }}
            >
              Upload
            </Button>
          </div>

          {/* Popup Modal for Unsupported Files */}
          <Modal
            isOpen={popupOpen}
            onClose={() => setPopupOpen(false)}
            title="Invalid File Type"
            confirmationText={popupMessage}
            onApprove={() => setPopupOpen(false)}
            approveText="OK"
          />
        </div>
      </div>
    )
  );
};

export default FileUploadModal;
