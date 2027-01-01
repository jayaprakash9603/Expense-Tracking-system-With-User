import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const DIALOG_SIZE_CLASSES = {
  sm: "sm:max-w-[26.5625rem]",
  md: "sm:max-w-[34rem]",
  lg: "sm:max-w-[42rem]",
};

export function AppDialog({
  open,
  onOpenChange,
  title,
  description,
  footer,
  children,
  className = "",
  size = "sm",
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "max-h-[90dvh] overflow-y-auto",
          DIALOG_SIZE_CLASSES[size] ?? DIALOG_SIZE_CLASSES.sm,
          className,
        )}
      >
        {(title || description) && (
          <DialogHeader>
            {title && <DialogTitle>{title}</DialogTitle>}
            {description && <DialogDescription>{description}</DialogDescription>}
          </DialogHeader>
        )}
        {children}
        {footer && <DialogFooter>{footer}</DialogFooter>}
      </DialogContent>
    </Dialog>
  );
}

export default AppDialog;
