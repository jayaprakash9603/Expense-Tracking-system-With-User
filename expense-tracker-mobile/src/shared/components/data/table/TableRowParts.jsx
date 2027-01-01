import { GripVertical } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { pxToRem } from "@/shared/constants/expenseFormLayout";

export function DragHandle({ id }) {
  const { attributes, listeners } = useSortable({ id });
  return (
    <Button
      {...attributes}
      {...listeners}
      variant="ghost"
      size="icon"
      className="size-7 text-muted-foreground hover:bg-transparent cursor-grab active:cursor-grabbing"
    >
      <GripVertical className="size-3 text-muted-foreground" />
    </Button>
  );
}

export function DraggableRow({ row, children, fixedRowStyle, fixedRowClassName }) {
  const { transform, transition, setNodeRef, isDragging } = useSortable({
    id: row.original.id ?? row.id,
  });

  return (
    <TableRow
      data-state={row.getIsSelected() && "selected"}
      data-dragging={isDragging}
      ref={setNodeRef}
      className={cn(
        "relative z-0",
        isDragging && "z-10 opacity-80 bg-muted/50",
        fixedRowClassName,
      )}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        ...fixedRowStyle,
      }}
    >
      {children}
    </TableRow>
  );
}

export function TableSkeleton({ colCount, rows = 5, rowHeightPx = null }) {
  const fixedStyle =
    rowHeightPx == null
      ? undefined
      : { height: pxToRem(rowHeightPx), maxHeight: pxToRem(rowHeightPx) };
  const fixedClass =
    rowHeightPx == null
      ? undefined
      : "overflow-hidden [&>td]:overflow-hidden [&>td]:align-middle [&>td]:py-2";
  return Array.from({ length: rows }).map((_, i) => (
    <TableRow key={i} className={fixedClass} style={fixedStyle}>
      {Array.from({ length: colCount }).map((_, j) => (
        <TableCell key={j}>
          <Skeleton className="h-4 w-full max-w-full" />
        </TableCell>
      ))}
    </TableRow>
  ));
}
