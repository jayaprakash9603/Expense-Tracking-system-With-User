import React, { useMemo } from "react";
import PropTypes from "prop-types";
import { Box } from "@mui/material";
import AppAutocomplete from "../AppAutocomplete";
import usePaymentMethods from "../../../../features/payment-methods/hooks/usePaymentMethods";
import { useTheme } from "../../../../hooks/useTheme";
import {
  findPaymentMethodByValue,
  arePaymentMethodsEqual,
  getPaymentMethodDisplayLabel,
  normalizePaymentMethod,
} from "../../../../utils/domain/paymentMethodUtils";
import { getPaymentMethodIcon } from "../../../../utils/ui/iconMapping";
import HighlightedText from "../../../common/HighlightedText";
import { createFuzzyFilterOptions } from "../../../../utils/data/fuzzyMatchUtils";

const PaymentMethodAutocomplete = ({
  value,
  onChange,
  transactionType = "loss",
  friendId = "",
  placeholder = "Select payment method",
  error = false,
  helperText = "",
  disabled = false,
  required = false,
  sx = {},
  size = "medium",
  onPaymentMethodChange = null,
  autoFocus = false,
  label = "",
  showLabel = false,
  autofetch = true,
}) => {
  const { colors } = useTheme();

  const filterOptions = useMemo(() => {
    return createFuzzyFilterOptions({
      getOptionLabel: (opt) => opt?.label || "",
      getOptionSearchText: (opt) => `${opt?.label || ""} ${opt?.value || ""}`,
    });
  }, []);

  const {
    processedPaymentMethods,
    loading: paymentMethodsLoading,
    error: paymentMethodsError,
  } = usePaymentMethods(friendId, transactionType, autofetch);

  const selectedPaymentMethod = useMemo(() => {
    return findPaymentMethodByValue(processedPaymentMethods, value);
  }, [value, processedPaymentMethods]);

  const handleChange = (event, newValue) => {
    const paymentMethodValue = newValue ? newValue.value : "";
    onChange(paymentMethodValue);

    if (onPaymentMethodChange) {
      onPaymentMethodChange(newValue);
    }
  };

  const handleInputChange = (event, newValue, reason) => {
    if (reason === "clear") {
      onChange("");
    }
  };

  const handleClose = () => {
  };

  const renderOption = (props, option, { inputValue }) => {

    const iconKey = option?.original?.icon || option?.value || "";
    const iconColor = option?.original?.color || colors.secondary_accent;

    return (
      <li
        {...props}
        style={{
          fontSize: size === "small" ? "0.875rem" : "0.92rem",
          paddingTop: 4,
          paddingBottom: 12,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
          maxWidth: 300,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
        title={option.label}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 24,
            height: 24,
            flexShrink: 0,
          }}
        >
          {getPaymentMethodIcon(iconKey, {
            sx: { color: iconColor, fontSize: 20 },
          })}
        </Box>
        <HighlightedText
          text={option.label}
          query={inputValue}
          title={option.label}
        />
      </li>
    );
  };

  const noOptionsText = paymentMethodsLoading
    ? "Loading payment methods..."
    : paymentMethodsError
      ? "Error loading payment methods"
      : transactionType
        ? `No ${
            transactionType === "loss" ? "expense" : "income"
          } payment methods available`
        : "No payment methods available";

  return (
    <div style={{ width: "100%", maxWidth: "300px" }}>
      {showLabel && label && (
        <label
          style={{
            color: "var(--color-primary-text)",
            fontSize: "0.875rem",
            fontWeight: "600",
            marginBottom: "4px",
            display: "block",
          }}
        >
          {label}
          {required && <span style={{ color: "#ff4d4f" }}> *</span>}
        </label>
      )}
      <AppAutocomplete
        options={processedPaymentMethods}
        value={selectedPaymentMethod}
        onChange={handleChange}
        onInputChange={handleInputChange}
        onClose={handleClose}
        getOptionLabel={getPaymentMethodDisplayLabel}
        isOptionEqualToValue={arePaymentMethodsEqual}
        filterOptions={filterOptions}
        renderOption={renderOption}
        placeholder={placeholder}
        error={error}
        helperText={helperText}
        disabled={disabled}
        loading={paymentMethodsLoading}
        noOptionsText={noOptionsText}
        size={size}
        autoFocus={autoFocus}
        sx={sx}
        startAdornment={
          selectedPaymentMethod ? (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mr: 0.5,
                ml: -0.5,
              }}
            >
              {getPaymentMethodIcon(
                selectedPaymentMethod.original?.icon ||
                  selectedPaymentMethod.value ||
                  "",
                {
                  sx: {
                    color:
                      selectedPaymentMethod.original?.color ||
                      colors.secondary_accent,
                    fontSize: 20,
                  },
                },
              )}
            </Box>
          ) : null
        }
      />
      {paymentMethodsError && !helperText && (
        <div
          style={{ color: "#ff4444", fontSize: "0.75rem", marginTop: "4px" }}
        >
          Error: {paymentMethodsError}
        </div>
      )}
    </div>
  );
};

PaymentMethodAutocomplete.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  transactionType: PropTypes.oneOf(["loss", "gain"]),
  friendId: PropTypes.string,
  placeholder: PropTypes.string,
  error: PropTypes.bool,
  helperText: PropTypes.string,
  disabled: PropTypes.bool,
  required: PropTypes.bool,
  sx: PropTypes.object,
  size: PropTypes.oneOf(["small", "medium"]),
  onPaymentMethodChange: PropTypes.func,
  autoFocus: PropTypes.bool,
  label: PropTypes.string,
  showLabel: PropTypes.bool,
  autofetch: PropTypes.bool,
};

export default PaymentMethodAutocomplete;
