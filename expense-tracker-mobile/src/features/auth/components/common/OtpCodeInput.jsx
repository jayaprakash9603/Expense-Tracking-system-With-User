import React, { useRef } from "react";
import { Input } from "@/shared/components/app-shadcn";
import { OTP_LENGTH } from "../../constants/authFlow";

const keepDigitsOnly = (rawValue) => rawValue.replace(/\D/g, "");

export function OtpCodeInput({
  value,
  onChange,
  onComplete,
  length = OTP_LENGTH,
  disabled = false,
  autoFocus = false,
}) {
  const inputRefs = useRef([]);

  const focusBox = (index) => {
    inputRefs.current[Math.min(index, length - 1)]?.focus();
  };

  const updateValue = (nextValue) => {
    onChange(nextValue);
    if (nextValue.length === length) onComplete?.(nextValue);
  };

  const fillFromDigits = (digits) => {
    const filled = digits.slice(0, length);
    updateValue(filled);
    focusBox(filled.length);
  };

  const handleChange = (index, rawValue) => {
    const digits = keepDigitsOnly(rawValue);
    if (digits.length > 1) {
      fillFromDigits(digits);
      return;
    }
    if (!digits) return;
    const insertAt = Math.min(index, value.length);
    updateValue(`${value.slice(0, insertAt)}${digits}${value.slice(insertAt + 1)}`);
    focusBox(insertAt + 1);
  };

  const handleKeyDown = (index, event) => {
    if (event.key !== "Backspace") return;
    event.preventDefault();
    const cursor = index < value.length ? index : Math.max(value.length - 1, 0);
    onChange(value.slice(0, cursor));
    focusBox(cursor);
  };

  const handleFocus = (event) => {
    event.target.select();
  };

  const handlePaste = (event) => {
    const pastedDigits = keepDigitsOnly(event.clipboardData.getData("text"));
    if (!pastedDigits) return;
    event.preventDefault();
    fillFromDigits(pastedDigits);
  };

  return (
    <div className="flex justify-center gap-2 sm:gap-3" onPaste={handlePaste}>
      {Array.from({ length }, (_, index) => (
        <Input
          key={index}
          ref={(node) => {
            inputRefs.current[index] = node;
          }}
          value={value[index] ?? ""}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onFocus={handleFocus}
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          disabled={disabled}
          autoFocus={autoFocus && index === 0}
          className="h-12 w-11 rounded-lg border-transparent bg-slate-200/70 p-0 text-center text-xl font-semibold tabular-nums shadow-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/40 sm:h-14 sm:w-12"
        />
      ))}
    </div>
  );
}

export default OtpCodeInput;
