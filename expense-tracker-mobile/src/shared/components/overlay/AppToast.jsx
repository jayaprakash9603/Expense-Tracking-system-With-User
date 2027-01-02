import React from "react";
import { ToastProvider, TOAST_TYPES, toastManager } from "@/components/ui/toast";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

const DEFAULT_TIMEOUT_MS = {
  [TOAST_TYPES.success]: 4000,
  [TOAST_TYPES.error]: 6000,
  [TOAST_TYPES.warning]: 5000,
  [TOAST_TYPES.info]: 4000,
  [TOAST_TYPES.loading]: 0,
  [TOAST_TYPES.copy]: 2000,
  message: 4000,
};

const HIGH_PRIORITY_TYPES = new Set([TOAST_TYPES.error, TOAST_TYPES.warning]);

function buildToastOptions(type, title, options = {}) {
  const timeoutKey = type ?? "message";
  return {
    id: options.id,
    type,
    title,
    description: options.description,
    timeout: options.timeout ?? options.duration ?? DEFAULT_TIMEOUT_MS[timeoutKey],
    priority: HIGH_PRIORITY_TYPES.has(type) ? "high" : "low",
    actionProps: options.action
      ? { children: options.action.label, onClick: options.action.onClick }
      : undefined,
  };
}

function showToast(type, title, options) {
  return toastManager.add(buildToastOptions(type, title, options));
}

function toPromiseMessage(type, message) {
  if (typeof message === "function") {
    return (result) => toPromiseMessage(type, message(result));
  }
  if (typeof message === "string") {
    return buildToastOptions(type, message);
  }
  return { ...buildToastOptions(type, message?.title), ...message, type };
}

function promiseToast(promise, messages = {}) {
  return toastManager.promise(promise, {
    loading: toPromiseMessage(TOAST_TYPES.loading, messages.loading),
    success: toPromiseMessage(TOAST_TYPES.success, messages.success),
    error: toPromiseMessage(TOAST_TYPES.error, messages.error),
  });
}

export const toast = Object.assign(
  (title, options) => showToast(undefined, title, options),
  {
    message: (title, options) => showToast(undefined, title, options),
    success: (title, options) => showToast(TOAST_TYPES.success, title, options),
    error: (title, options) => showToast(TOAST_TYPES.error, title, options),
    warning: (title, options) => showToast(TOAST_TYPES.warning, title, options),
    info: (title, options) => showToast(TOAST_TYPES.info, title, options),
    loading: (title, options) => showToast(TOAST_TYPES.loading, title, options),
    copy: (title, options) => showToast(TOAST_TYPES.copy, title, options),
    promise: promiseToast,
    dismiss: (id) => toastManager.close(id),
  },
);

export function AppToaster() {
  const { t } = useLanguage();
  return <ToastProvider position="bottom-right" closeLabel={t("common.close")} />;
}

export default AppToaster;
