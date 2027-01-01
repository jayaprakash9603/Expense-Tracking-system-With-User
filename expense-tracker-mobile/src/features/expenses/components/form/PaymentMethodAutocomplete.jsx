import React, { useMemo, useCallback } from "react";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { AppSelect } from "@/shared/components/form/AppSelect";
import { useExpensePaymentMethods } from "../../hooks/list/useExpensePaymentMethods";
import {
  findPaymentMethodByValue,
  getPaymentMethodDisplayLabel,
} from "@/domain/shared/paymentMethod.utils";

export function PaymentMethodAutocomplete({
  value,
  onChange,
  options,
  friendId = "",
  transactionType = "loss",
  autofetch = true,
  placeholder,
  error = false,
}) {
  const { t } = useLanguage();
  const resolvedPlaceholder = placeholder ?? t("expenseForm.placeholders.paymentMethod");
  const hasExternalOptions = Array.isArray(options);
  const {
    processedPaymentMethods,
    loading,
    refetch,
  } = useExpensePaymentMethods(
    friendId,
    transactionType,
    hasExternalOptions ? false : autofetch,
  );

  const resolvedOptions = useMemo(
    () => (hasExternalOptions ? options : processedPaymentMethods),
    [hasExternalOptions, options, processedPaymentMethods],
  );

  const selectedOption = useMemo(
    () => findPaymentMethodByValue(resolvedOptions, value),
    [resolvedOptions, value],
  );

  const selectOptions = useMemo(
    () =>
      (resolvedOptions || []).map((option) => ({
        value: String(option?.value ?? ""),
        label: getPaymentMethodDisplayLabel(option),
      })),
    [resolvedOptions],
  );

  const handleChange = useCallback(
    (nextValue) => {
      onChange?.(nextValue || "");
    },
    [onChange],
  );

  const handleOpenChange = useCallback(
    (open) => {
      if (open && !hasExternalOptions) {
        refetch?.();
      }
    },
    [hasExternalOptions, refetch],
  );

  return (
    <AppSelect
      value={selectedOption ? String(selectedOption.value ?? "") : ""}
      onChange={handleChange}
      onOpenChange={handleOpenChange}
      options={selectOptions}
      placeholder={resolvedPlaceholder}
      disabled={!hasExternalOptions && loading}
      triggerClassName={error ? "border-destructive" : undefined}
    />
  );
}

export default PaymentMethodAutocomplete;
