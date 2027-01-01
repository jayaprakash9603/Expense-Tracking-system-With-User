import React, { useState } from "react";
import PropTypes from "prop-types";
import AppAutocomplete from "../AppAutocomplete";
import useExpenseNames from "../../../../features/expenses/hooks/useExpenseNames";
import { useTheme } from "../../../../hooks/useTheme";
import {
  findExactNameMatch,
  areNamesEqual,
  getNameDisplayLabel,
  sanitizeName,
} from "../../../../utils/domain/nameUtils";
import HighlightedText from "../../../common/HighlightedText";

const isNoDataOption = (option) =>
  Boolean(option && typeof option === "object" && option.__isNoDataOption);

const ExpenseNameAutocomplete = ({
  value = "",
  onChange,
  friendId = "",
  label = "",
  placeholder = "Enter name",
  error = false,
  helperText = "",
  disabled = false,
  required = false,
  sx = {},
  size = "medium",
  onNameSelect = null,
  autoFocus = false,
  showLabel = true,
  freeSolo = true,
  autofetch = true,
  maxSuggestions = 50,
  autoHighlight = true,
  clearOnEscape = true,
  noDataText = "No expense names found",
}) => {
  const { colors } = useTheme();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const {
    suggestions,
    loading: namesLoading,
    error: namesError,
    setInputValue,
    fetchNames,
  } = useExpenseNames(friendId, autofetch, maxSuggestions);

  const handleChange = (event, newValue) => {
    const nameValue = sanitizeName(newValue || "");
    onChange(nameValue);

    if (onNameSelect) {
      onNameSelect(nameValue);
    }
  };

  const handleInputChange = (event, inputValue, reason) => {
    setInputValue(inputValue);

    if (reason === "input" && freeSolo) {
      const sanitized = sanitizeName(inputValue);
      onChange(sanitized);
    }

    if (reason === "input" && inputValue) {
      const exactMatch = findExactNameMatch(suggestions, inputValue);
      if (exactMatch && !areNamesEqual(exactMatch, value)) {
        onChange(exactMatch);
        if (onNameSelect) {
          onNameSelect(exactMatch);
        }
      }
    }
  };

  const renderOption = (props, option, { inputValue }) => (
    <li
      {...props}
      style={{
        fontSize: size === "small" ? "0.875rem" : "0.92rem",
        paddingTop: 6,
        paddingBottom: 6,
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
        maxWidth: 300,
      }}
      title={option}
    >
      <HighlightedText text={option} query={inputValue} title={option} />
    </li>
  );

  const noOptionsText = namesLoading
    ? "Loading names..."
    : namesError
      ? "Error loading names"
      : noDataText;
  const shouldInjectNoDataOption =
    freeSolo && isDropdownOpen && !namesLoading && !namesError && suggestions.length === 0;
  const renderedOptions = shouldInjectNoDataOption
    ? [{ __isNoDataOption: true, label: noOptionsText }]
    : suggestions;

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
        options={renderedOptions}
        value={value}
        onChange={(event, newValue) => {
          if (isNoDataOption(newValue)) {
            return;
          }
          handleChange(event, newValue);
        }}
        onInputChange={handleInputChange}
        onOpen={() => {
          setIsDropdownOpen(true);
          fetchNames();
        }}
        onClose={() => {
          setIsDropdownOpen(false);
        }}
        getOptionLabel={getNameDisplayLabel}
        isOptionEqualToValue={(option, val) => areNamesEqual(option, val)}
        renderOption={(props, option, state) => {
          if (isNoDataOption(option)) {
            return (
              <li
                {...props}
                style={{
                  fontSize: size === "small" ? "0.875rem" : "0.95rem",
                  color: "var(--color-primary-text)",
                  paddingTop: 10,
                  paddingBottom: 10,
                }}
              >
                {option.label}
              </li>
            );
          }
          return renderOption(props, option, state);
        }}
        filterOptions={shouldInjectNoDataOption ? (options) => options : undefined}
        placeholder={placeholder}
        error={error}
        helperText={helperText}
        disabled={disabled}
        loading={namesLoading}
        noOptionsText={noOptionsText}
        size={size}
        autoFocus={autoFocus}
        freeSolo={freeSolo}
        autoHighlight={autoHighlight}
        clearOnEscape={clearOnEscape}
        sx={sx}
      />
      {namesError &&
        !helperText &&
        !namesLoading &&
        suggestions.length === 0 && (
          <div
            style={{ color: "#ff4444", fontSize: "0.75rem", marginTop: "4px" }}
          >
            Error: {namesError}
          </div>
        )}
    </div>
  );
};

ExpenseNameAutocomplete.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  friendId: PropTypes.string,
  label: PropTypes.string,
  placeholder: PropTypes.string,
  error: PropTypes.bool,
  helperText: PropTypes.string,
  disabled: PropTypes.bool,
  required: PropTypes.bool,
  sx: PropTypes.object,
  size: PropTypes.oneOf(["small", "medium"]),
  onNameSelect: PropTypes.func,
  autoFocus: PropTypes.bool,
  showLabel: PropTypes.bool,
  freeSolo: PropTypes.bool,
  autofetch: PropTypes.bool,
  maxSuggestions: PropTypes.number,
  autoHighlight: PropTypes.bool,
  clearOnEscape: PropTypes.bool,
  noDataText: PropTypes.string,
};

export default ExpenseNameAutocomplete;
