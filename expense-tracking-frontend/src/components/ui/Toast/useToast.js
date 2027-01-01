import { useState, useCallback, useMemo } from "react";
import AppToast from "./AppToast";

const useToast = (defaultOptions = {}) => {
  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "info",
    title: undefined,
    ...defaultOptions,
  });

  const showToast = useCallback((message, severityOrOptions = "info") => {
    const options =
      typeof severityOrOptions === "string"
        ? { severity: severityOrOptions }
        : severityOrOptions;

    setToast((prev) => ({
      ...prev,
      open: true,
      message,
      severity: options.severity || "info",
      title: options.title,
      autoHideDuration: options.autoHideDuration,
    }));
  }, []);

  const hideToast = useCallback((event, reason) => {

    if (reason === "clickaway") {
      return;
    }
    setToast((prev) => ({ ...prev, open: false }));
  }, []);

  const success = useCallback(
    (message, options = {}) =>
      showToast(message, { severity: "success", ...options }),
    [showToast],
  );

  const error = useCallback(
    (message, options = {}) =>
      showToast(message, { severity: "error", ...options }),
    [showToast],
  );

  const warning = useCallback(
    (message, options = {}) =>
      showToast(message, { severity: "warning", ...options }),
    [showToast],
  );

  const info = useCallback(
    (message, options = {}) =>
      showToast(message, { severity: "info", ...options }),
    [showToast],
  );

  const ToastComponent = useMemo(
    () =>
      function ToastWrapper(props) {
        return (
          <AppToast
            open={toast.open}
            message={toast.message}
            severity={toast.severity}
            title={toast.title}
            autoHideDuration={toast.autoHideDuration || 3000}
            onClose={hideToast}
            {...props}
          />
        );
      },
    [toast, hideToast],
  );

  return {

    toast,
    isOpen: toast.open,

    showToast,
    hideToast,
    success,
    error,
    warning,
    info,

    ToastComponent,
  };
};

export default useToast;
