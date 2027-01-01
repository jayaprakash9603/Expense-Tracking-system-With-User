import * as React from "react";
import { OTPField as OTPFieldPrimitive } from "@base-ui/react/otp-field";

import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";

const OTPFieldSizeContext = React.createContext("default");

const INPUT_SIZE_CLASS = {
  default: "size-9 text-base sm:size-8 sm:text-sm",
  lg: "size-10 text-lg sm:size-9 sm:text-base",
};

const INPUT_BASE_CLASS =
  "relative min-w-0 rounded-lg border border-input bg-background text-center text-foreground shadow-sm outline-none transition-shadow placeholder:text-muted-foreground focus-visible:z-10 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive aria-invalid:ring-destructive disabled:cursor-not-allowed disabled:opacity-50";

export function OTPField({ className, size = "default", children, ...props }) {
  return (
    <OTPFieldSizeContext.Provider value={size}>
      <OTPFieldPrimitive.Root
        className={cn("flex items-center gap-2", className)}
        data-size={size}
        data-slot="otp-field"
        {...props}
      >
        {children}
      </OTPFieldPrimitive.Root>
    </OTPFieldSizeContext.Provider>
  );
}

export function OTPFieldInput({ className, ...props }) {
  const size = React.useContext(OTPFieldSizeContext);
  return (
    <OTPFieldPrimitive.Input
      className={cn(INPUT_BASE_CLASS, INPUT_SIZE_CLASS[size] ?? INPUT_SIZE_CLASS.default, className)}
      data-slot="otp-field-input"
      spellCheck={false}
      {...props}
    />
  );
}

export function OTPFieldSeparator({ className, ...props }) {
  return (
    <OTPFieldPrimitive.Separator
      render={
        <Separator
          className={cn(
            "rounded-full bg-input data-[orientation=horizontal]:h-0.5 data-[orientation=horizontal]:w-3",
            className,
          )}
          orientation="horizontal"
          {...props}
        />
      }
    />
  );
}

export { OTPFieldPrimitive };
