import * as React from "react";
import { File as FileIcon, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/*
 * Drag-and-drop file picker with a file list, modelled on the shadcn
 * "File Upload Dropzone" block. Compose the parts inside <FileUpload />.
 * The component owns no copy and no validation rules: callers pass labels
 * and decide what to do with the files it reports.
 */

const FileUploadContext = React.createContext(null);

function useFileUploadContext() {
  const context = React.useContext(FileUploadContext);
  if (!context) {
    throw new Error("File upload parts must be rendered inside <FileUpload />.");
  }
  return context;
}

function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(1)} ${units[unit]}`;
}

export function FileUpload({
  value = [],
  onValueChange,
  onFileReject,
  accept,
  multiple = false,
  maxFiles = 1,
  maxSize,
  disabled = false,
  invalid = false,
  className,
  children,
}) {
  const inputRef = React.useRef(null);
  const [isDragging, setDragging] = React.useState(false);

  const openPicker = React.useCallback(() => {
    if (!disabled) inputRef.current?.click();
  }, [disabled]);

  // Single-file mode replaces the current file; multi-file mode appends up to maxFiles.
  const addFiles = React.useCallback(
    (incoming) => {
      const withinSize = incoming.filter((file) => {
        if (maxSize && file.size > maxSize) {
          onFileReject?.(file, "size");
          return false;
        }
        return true;
      });
      if (withinSize.length === 0) return;

      if (!multiple) {
        onValueChange?.([withinSize[withinSize.length - 1]]);
        return;
      }

      const room = Math.max(0, maxFiles - value.length);
      withinSize.slice(room).forEach((file) => onFileReject?.(file, "count"));
      if (room === 0) return;
      onValueChange?.([...value, ...withinSize.slice(0, room)]);
    },
    [maxSize, maxFiles, multiple, value, onFileReject, onValueChange],
  );

  const removeAt = React.useCallback(
    (index) => {
      if (disabled) return;
      onValueChange?.(value.filter((_, position) => position !== index));
    },
    [disabled, value, onValueChange],
  );

  const contextValue = React.useMemo(
    () => ({ disabled, invalid, isDragging, setDragging, addFiles, openPicker, removeAt }),
    [disabled, invalid, isDragging, addFiles, openPicker, removeAt],
  );

  return (
    <FileUploadContext.Provider value={contextValue}>
      <div
        data-slot="file-upload"
        className={cn("relative flex w-full max-w-md flex-col gap-2", className)}
      >
        {children}
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
          onChange={(event) => {
            addFiles(Array.from(event.target.files ?? []));
            event.target.value = "";
          }}
        />
      </div>
    </FileUploadContext.Provider>
  );
}

export function FileUploadDropzone({ className, children, ...props }) {
  const { disabled, invalid, setDragging, addFiles, openPicker, isDragging } =
    useFileUploadContext();

  return (
    <div
      role="region"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled || undefined}
      aria-invalid={invalid || undefined}
      data-slot="file-upload-dropzone"
      data-dragging={isDragging ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      onClick={() => openPicker()}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openPicker();
        }
      }}
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        if (!disabled) addFiles(Array.from(event.dataTransfer?.files ?? []));
      }}
      className={cn(
        "relative flex cursor-pointer select-none flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 outline-none transition-colors",
        "hover:bg-accent/30 focus-visible:border-ring/50 focus-visible:ring-2 focus-visible:ring-ring/50",
        "data-[dragging]:border-primary/30 data-[dragging]:bg-accent/30",
        "aria-[invalid=true]:border-destructive aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-destructive/20",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export const FileUploadTrigger = React.forwardRef(({ className, onClick, ...props }, ref) => {
  const { disabled, openPicker } = useFileUploadContext();

  return (
    <Button
      ref={ref}
      type="button"
      variant="outline"
      size="sm"
      data-slot="file-upload-trigger"
      disabled={disabled}
      className={cn("mt-2 h-8 w-fit gap-1 rounded-md px-2.5 shadow-sm", className)}
      onClick={(event) => {
        // The dropzone also opens the picker on click; stop the bubble so it opens once.
        event.stopPropagation();
        onClick?.(event);
        openPicker();
      }}
      {...props}
    />
  );
});
FileUploadTrigger.displayName = "FileUploadTrigger";

export function FileUploadList({ className, ...props }) {
  return (
    <div
      role="list"
      data-slot="file-upload-list"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  );
}

export function FileUploadItem({
  file,
  index,
  preview,
  removeLabel = "Remove file",
  className,
}) {
  const { disabled, removeAt } = useFileUploadContext();

  return (
    <div
      role="listitem"
      data-slot="file-upload-item"
      className={cn("relative flex items-center gap-2.5 rounded-md border p-3", className)}
    >
      <div
        data-slot="file-upload-preview"
        className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded border bg-accent/50"
      >
        {preview ?? <FileIcon className="size-5 text-muted-foreground" aria-hidden="true" />}
      </div>
      <div data-slot="file-upload-metadata" className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-medium">{file.name}</span>
        <span className="truncate text-xs text-muted-foreground">{formatFileSize(file.size)}</span>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        data-slot="file-upload-item-delete"
        disabled={disabled}
        aria-label={removeLabel}
        onClick={() => removeAt(index)}
        className="size-7 shrink-0"
      >
        <X className="size-4" aria-hidden="true" />
      </Button>
    </div>
  );
}
