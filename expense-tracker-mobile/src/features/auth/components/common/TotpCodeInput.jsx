import React from "react";
import { OTPField, OTPFieldInput } from "@/shared/components/app-shadcn";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { OTP_LENGTH } from "../../constants/authFlow";

// Authenticator (TOTP) code entry built on the OTP field. Same props as OtpCodeInput,
// so TOTP call sites only switch the component name. Email codes keep OtpCodeInput.
export function TotpCodeInput({
  value,
  onChange,
  onComplete,
  length = OTP_LENGTH,
  disabled = false,
  autoFocus = false,
}) {
  const { t } = useLanguage();
  const label = t("mfaSetup.authenticatorCode");

  return (
    <OTPField
      aria-label={label}
      length={length}
      size="lg"
      value={value}
      onValueChange={(nextValue) => onChange(nextValue)}
      onValueComplete={(nextValue) => onComplete?.(nextValue)}
      disabled={disabled}
      className="justify-center gap-2 sm:gap-3"
    >
      {Array.from({ length }, (_, index) => (
        <OTPFieldInput
          key={index}
          autoFocus={autoFocus && index === 0}
          aria-label={index === 0 ? undefined : `${label} ${index + 1}/${length}`}
          className="h-12 w-11 font-semibold tabular-nums sm:h-14 sm:w-12"
        />
      ))}
    </OTPField>
  );
}

export default TotpCodeInput;
