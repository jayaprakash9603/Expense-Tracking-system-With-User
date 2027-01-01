import React, { useMemo } from "react";
import {
  Autocomplete as MuiAutocomplete,
  CircularProgress,
} from "@mui/material";
import PropTypes from "prop-types";
import ReusableTextField from "./ReusableTextField";
import { useTheme } from "../hooks/useTheme";
import HighlightedText from "./common/HighlightedText";
import { createFuzzyFilterOptions } from "../utils/data/fuzzyMatchUtils";

const ReusableAutocomplete = ({
  options = [],
  value = null,
  onChange,
  onInputChange,
  getOptionLabel = (option) => option?.label || option?.name || "",
  isOptionEqualToValue = (option, value) => option?.id === value?.id,
  filterOptions,
  renderOption,
  placeholder = "",
  error = false,
  helperText = "",
  disabled = false,
  loading = false,
  loadingText = "Loading...",
  noOptionsText = "No options found",
  size = "medium",
  autoHighlight = true,
  autoFocus = false,
  clearOnBlur = false,
  clearOnEscape = true,
  disableClearable = false,
  freeSolo = false,
  sx = {},
  backgroundColor = "#29282b",
  textColor = "#fff",
  borderColor = "rgb(75, 85, 99)",
  focusBorderColor = "#00dac6",
  errorBorderColor = "#ff4d4f",
  placeholderColor = "#9ca3af",
  startAdornment,
  endAdornment,
  multiple = false,
  id,
  ...restProps
}) => {
  const { colors } = useTheme();

  const effectiveBgColor =
    backgroundColor === "#29282b" ? colors.primary_bg : backgroundColor;
  const effectiveTextColor =
    textColor === "#fff" ? colors.primary_text : textColor;
  const effectiveBorderColor =
    borderColor === "rgb(75, 85, 99)" ? colors.border_color : borderColor;
  const effectiveFocusBorderColor =
    focusBorderColor === "#00dac6" ? colors.primary_accent : focusBorderColor;
  const effectivePlaceholderColor =
    placeholderColor === "#9ca3af" ? colors.placeholder_text : placeholderColor;

  const defaultSx = {
    width: "100%",
    maxWidth: "300px",
    "& .MuiInputBase-root": {
      backgroundColor: effectiveBgColor,
      color: effectiveTextColor,
      height: size === "small" ? "40px" : "56px",
      fontSize: size === "small" ? "14px" : "16px",
    },
    "& .MuiInputBase-input": {
      color: effectiveTextColor,
      "&::placeholder": {
        color: effectivePlaceholderColor,
        opacity: 1,
      },
    },
    "& .MuiOutlinedInput-root": {
      "& fieldset": {
        borderColor: error ? errorBorderColor : effectiveBorderColor,
        borderWidth: error ? "2px" : "1px",
      },
      "&:hover fieldset": {
        borderColor: error ? errorBorderColor : effectiveBorderColor,
      },
      "&.Mui-focused fieldset": {
        borderColor: error ? errorBorderColor : effectiveFocusBorderColor,
        borderWidth: "2px",
      },
    },
    "& .MuiAutocomplete-option": {
      fontSize: size === "small" ? "0.75rem" : "0.8125rem",
      paddingTop: "6px",
      paddingBottom: "6px",
    },
    "& .MuiAutocomplete-listbox": {
      backgroundColor: "var(--color-primary-bg)",
      color: effectiveTextColor,
    },
    "& .MuiAutocomplete-option:hover": {
      backgroundColor: "var(--color-hover-bg)",
    },
    "& .MuiAutocomplete-option[aria-selected='true']": {
      backgroundColor: "var(--color-hover-bg)",
    },
    "& .MuiAutocomplete-option.Mui-focused": {
      backgroundColor: "var(--color-hover-bg)",
    },
    "& .MuiAutocomplete-paper": {
      backgroundColor: "var(--color-primary-bg)",
    },
    "& .MuiAutocomplete-noOptions": {
      color: "var(--color-secondary-text)",
    },
    "& .MuiAutocomplete-loading": {
      color: "var(--color-secondary-text)",
    },
    ...sx,
  };

  const highlightColor =
    colors.primary_accent || colors.accent_color || colors.primary || "#00dac6";

  const defaultFilterOptions = useMemo(() => {
    return createFuzzyFilterOptions({ getOptionLabel });
  }, [getOptionLabel]);

  const defaultRenderOption = (props, option, { inputValue }) => {
    const label = getOptionLabel(option);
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
        }}
        title={label}
      >
        <HighlightedText
          text={label}
          query={inputValue}
          highlightStyle={{ color: highlightColor, fontWeight: 700 }}
          title={label}
        />
      </li>
    );
  };

  return (
    <MuiAutocomplete
      id={id}
      options={options}
      value={value}
      onChange={onChange}
      onInputChange={onInputChange}
      getOptionLabel={getOptionLabel}
      isOptionEqualToValue={isOptionEqualToValue}
      filterOptions={filterOptions || defaultFilterOptions}
      renderOption={renderOption || defaultRenderOption}
      loading={loading}
      loadingText={loadingText}
      noOptionsText={noOptionsText}
      disabled={disabled}
      autoHighlight={autoHighlight}
      autoFocus={autoFocus}
      clearOnBlur={clearOnBlur}
      clearOnEscape={clearOnEscape}
      disableClearable={disableClearable}
      freeSolo={freeSolo}
      multiple={multiple}
      sx={defaultSx}
      renderInput={(params) => (
        <ReusableTextField
          {...params}
          placeholder={placeholder}
          error={error}
          helperText={helperText}
          size={size}
          backgroundColor={effectiveBgColor}
          textColor={effectiveTextColor}
          borderColor={effectiveBorderColor}
          focusBorderColor={effectiveFocusBorderColor}
          errorBorderColor={errorBorderColor}
          placeholderColor={effectivePlaceholderColor}
          InputProps={{
            ...params.InputProps,
            startAdornment: (
              <>
                {startAdornment}
                {params.InputProps.startAdornment}
              </>
            ),
            endAdornment: (
              <>
                {loading ? (
                  <CircularProgress color="inherit" size={20} />
                ) : null}
                {endAdornment}
                {params.InputProps.endAdornment}
              </>
            ),
          }}
        />
      )}
      {...restProps}
    />
  );
};

ReusableAutocomplete.propTypes = {
  options: PropTypes.array,
  value: PropTypes.any,
  onChange: PropTypes.func,
  onInputChange: PropTypes.func,
  getOptionLabel: PropTypes.func,
  isOptionEqualToValue: PropTypes.func,
  filterOptions: PropTypes.func,
  renderOption: PropTypes.func,
  placeholder: PropTypes.string,
  error: PropTypes.bool,
  helperText: PropTypes.string,
  disabled: PropTypes.bool,
  loading: PropTypes.bool,
  loadingText: PropTypes.string,
  noOptionsText: PropTypes.string,
  size: PropTypes.oneOf(["small", "medium"]),
  autoHighlight: PropTypes.bool,
  autoFocus: PropTypes.bool,
  clearOnBlur: PropTypes.bool,
  clearOnEscape: PropTypes.bool,
  disableClearable: PropTypes.bool,
  freeSolo: PropTypes.bool,
  sx: PropTypes.object,
  backgroundColor: PropTypes.string,
  textColor: PropTypes.string,
  borderColor: PropTypes.string,
  focusBorderColor: PropTypes.string,
  errorBorderColor: PropTypes.string,
  placeholderColor: PropTypes.string,
  startAdornment: PropTypes.node,
  endAdornment: PropTypes.node,
  multiple: PropTypes.bool,
  id: PropTypes.string,
};

export default ReusableAutocomplete;
