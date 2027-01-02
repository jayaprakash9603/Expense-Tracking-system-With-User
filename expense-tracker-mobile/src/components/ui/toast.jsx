import * as React from "react";
import { Toast as ToastPrimitive } from "@base-ui/react/toast";
import { AlertTriangle, CheckCircle2, CircleAlert, Copy, Info, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";

export const toastManager = ToastPrimitive.createToastManager();

export const TOAST_TYPES = Object.freeze({
  success: "success",
  error: "error",
  warning: "warning",
  info: "info",
  loading: "loading",
  copy: "copy",
});

const TOAST_VARIANTS = {
  [TOAST_TYPES.success]: {
    icon: CheckCircle2,
    iconClassName: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
    accentClassName: "bg-emerald-500",
  },
  [TOAST_TYPES.error]: {
    icon: CircleAlert,
    iconClassName: "bg-destructive/15 text-destructive",
    accentClassName: "bg-destructive",
  },
  [TOAST_TYPES.warning]: {
    icon: AlertTriangle,
    iconClassName: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
    accentClassName: "bg-amber-500",
  },
  [TOAST_TYPES.info]: {
    icon: Info,
    iconClassName: "bg-primary/15 text-primary",
    accentClassName: "bg-primary",
  },
  [TOAST_TYPES.loading]: {
    icon: Loader2,
    iconClassName: "bg-primary/15 text-primary",
    iconAnimation: "animate-spin",
    accentClassName: "bg-primary",
  },
  [TOAST_TYPES.copy]: {
    icon: Copy,
    iconClassName: "bg-sky-500/15 text-sky-600 dark:text-sky-400",
    accentClassName: "bg-sky-500",
  },
};

const DEFAULT_VARIANT = {
  icon: null,
  iconClassName: "",
  accentClassName: "bg-border",
};

const TOAST_VIEWPORT_Z_INDEX = "z-[10000]";

const VIEWPORT_POSITION_CLASSES = {
  "top-left": "top-[calc(1rem+env(safe-area-inset-top))] left-4 items-start sm:top-6 sm:left-6 flex-col-reverse",
  "top-center": "top-[calc(1rem+env(safe-area-inset-top))] left-1/2 -translate-x-1/2 items-center sm:top-6 flex-col-reverse",
  "top-right": "top-[calc(1rem+env(safe-area-inset-top))] right-4 items-end sm:top-6 sm:right-6 flex-col-reverse",
  "bottom-left": "bottom-[calc(6.5rem+env(safe-area-inset-bottom))] left-4 items-start md:bottom-6 md:left-6 flex-col",
  "bottom-center": "bottom-[calc(6.5rem+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 items-center md:bottom-6 flex-col",
  "bottom-right": "bottom-[calc(6.5rem+env(safe-area-inset-bottom))] right-4 items-end md:bottom-6 md:right-6 flex-col",
};

export function getToastVariant(type) {
  return TOAST_VARIANTS[type] ?? DEFAULT_VARIANT;
}

export function ToastViewport({ position = "bottom-right", className, ...props }) {
  return (
    <ToastPrimitive.Viewport
      className={cn(
        "pointer-events-none fixed flex w-[min(24rem,calc(100vw-2rem))] max-w-[calc(100vw-2rem)] gap-2 outline-none",
        TOAST_VIEWPORT_Z_INDEX,
        VIEWPORT_POSITION_CLASSES[position] ?? VIEWPORT_POSITION_CLASSES["bottom-right"],
        className,
      )}
      {...props}
    />
  );
}

function ToastIcon({ type }) {
  const variant = getToastVariant(type);
  if (!variant.icon) return null;
  const Icon = variant.icon;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full",
        variant.iconClassName,
      )}
    >
      <Icon className={cn("size-4", variant.iconAnimation)} />
    </span>
  );
}

export function ToastItem({ toast, closeLabel = "Close" }) {
  const variant = getToastVariant(toast.type);
  const hasActions = Boolean(toast.actionProps);

  return (
    <ToastPrimitive.Root
      toast={toast}
      swipeDirection={["right", "down"]}
      className={cn(
        "pointer-events-auto relative w-full overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-lg shadow-black/10 ring-1 ring-black/5",
        "transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none",
        "data-[starting-style]:translate-x-6 data-[starting-style]:opacity-0",
        "data-[ending-style]:translate-x-6 data-[ending-style]:opacity-0",
        "data-[limited]:hidden",
      )}
    >
      <span
        aria-hidden="true"
        className={cn("absolute inset-y-0 left-0 w-1", variant.accentClassName)}
      />
      <ToastPrimitive.Content className="flex items-start gap-3 py-3.5 pl-4 pr-3">
        <ToastIcon type={toast.type} />
        <div className="min-w-0 flex-1 space-y-0.5 pt-0.5">
          {toast.title ? (
            <ToastPrimitive.Title className="text-sm font-semibold leading-5 text-foreground">
              {toast.title}
            </ToastPrimitive.Title>
          ) : null}
          {toast.description ? (
            <ToastPrimitive.Description className="text-sm leading-5 text-muted-foreground">
              {toast.description}
            </ToastPrimitive.Description>
          ) : null}
          {hasActions ? (
            <ToastPrimitive.Action
              {...toast.actionProps}
              className="mt-2 inline-flex h-8 items-center justify-center rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          ) : null}
        </div>
        <ToastPrimitive.Close
          aria-label={closeLabel}
          className="-mr-1 -mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <X className="size-4" />
        </ToastPrimitive.Close>
      </ToastPrimitive.Content>
    </ToastPrimitive.Root>
  );
}

function ToastList({ closeLabel }) {
  const { toasts } = ToastPrimitive.useToastManager();
  return toasts.map((toast) => (
    <ToastItem key={toast.id} toast={toast} closeLabel={closeLabel} />
  ));
}

export function ToastProvider({
  children,
  position = "bottom-right",
  closeLabel = "Close",
  limit = 3,
  timeout = 4000,
  portalProps,
}) {
  return (
    <ToastPrimitive.Provider toastManager={toastManager} limit={limit} timeout={timeout}>
      {children}
      <ToastPrimitive.Portal {...portalProps}>
        <ToastViewport position={position}>
          <ToastList closeLabel={closeLabel} />
        </ToastViewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  );
}
