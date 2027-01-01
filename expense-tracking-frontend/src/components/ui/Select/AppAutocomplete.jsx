import React, { useMemo } from "react";
import {
  Autocomplete as MuiAutocomplete,
  CircularProgress,
} from "@mui/material";
import PropTypes from "prop-types";
import { AppTextField } from "../TextField";
import { useTheme } from "../../../hooks/useTheme";
import HighlightedText from "../../common/HighlightedText";
import { createFuzzyFilterOptions } from "../../../utils/data/fuzzyMatchUtils";

const AppAutocomplete = React.forwardRef(
  (
    {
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
      multiple = false,
      startAdornment,
      endAdornment,
      id,
      sx = {},
      ...restProps
    },
    ref,
  ) => {
    const { colors } = useTheme();

    const bgColor = colors.primary_bg || "#1f1f23";
    const textColor = colors.primary_text || "#fff";
    const borderColor = colors.border_color || "rgb(75, 85, 99)";
    const focusBorderColor = colors.primary_accent || "#00dac6";
    const errorBorderColor = colors.error || "#ff4d4f";
    const placeholderColor = colors.placeholder_text || "#9ca3af";
    const highlightColor = colors.primary_accent || "#00dac6";

    const autocompleteSx = {
      width: "100%",
      "& .MuiAutocomplete-option": {
        fontSize: size === "small" ? "0.875rem" : "0.95rem",
        paddingTop: "8px",
        paddingBottom: "8px",
      },
      "& .MuiAutocomplete-listbox": {
        backgroundColor: bgColor,
        color: textColor,
      },
      "& .MuiAutocomplete-option:hover": {
        backgroundColor: "var(--color-hover-bg)" || "rgba(255, 255, 255, 0.08)",
      },
      "& .MuiAutocomplete-option[aria-selected='true']": {
        backgroundColor: colors.selected_bg || "rgba(0, 218, 198, 0.15)",
      },
      "& .MuiAutocomplete-option.Mui-focused": {
        backgroundColor: "var(--color-hover-bg)" || "rgba(255, 255, 255, 0.08)",
      },
      "& .MuiAutocomplete-paper": {
        backgroundColor: bgColor,
        border: `1px solid ${borderColor}`,
        borderRadius: "8px",
        boxShadow: "0 10px 40px rgba(0, 0, 0, 0.3)",
      },
      "& .MuiAutocomplete-noOptions": {
        color: "var(--color-secondary-text)" || placeholderColor,
        backgroundColor: bgColor,
      },
      "& .MuiAutocomplete-loading": {
        color: "var(--color-secondary-text)" || placeholderColor,
        backgroundColor: bgColor,
      },
      "& .MuiInputBase-root": {
        backgroundColor: "transparent",
      },
      "& .MuiInputBase-input": {
        backgroundColor: "transparent",
      },
      ...sx,
    };

    const defaultFilterOptions = useMemo(() => {
      try {
        return createFuzzyFilterOptions({ getOptionLabel });
      } catch {

        return undefined;
      }
    }, [getOptionLabel]);

    const defaultRenderOption = (props, option, { inputValue }) => {
      const label = getOptionLabel(option);
      return (
        <li
          {...props}
          style={{
            fontSize: size === "small" ? "0.875rem" : "0.95rem",
            paddingTop: 8,
            paddingBottom: 8,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
          title={label}
        >
          {HighlightedText ? (
            <HighlightedText
              text={label}
              query={inputValue}
              highlightStyle={{ color: highlightColor, fontWeight: 700 }}
            />
          ) : (
            label
          )}
        </li>
      );
    };

    return (
      <MuiAutocomplete
        ref={ref}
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
        clearOnBlur={clearOnBlur}
        clearOnEscape={clearOnEscape}
        disableClearable={disableClearable}
        freeSolo={freeSolo}
        multiple={multiple}
        sx={autocompleteSx}
        renderInput={(params) => (
          <AppTextField
            {...params}
            placeholder={placeholder}
            error={error}
            helperText={helperText}
            size={size}
            autoFocus={autoFocus}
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
  },
);

AppAutocomplete.displayName = "AppAutocomplete";

AppAutocomplete.propTypes = {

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

  size: PropTypes.oneOf(["small", "medium", "large"]),

  autoHighlight: PropTypes.bool,

  autoFocus: PropTypes.bool,

  clearOnBlur: PropTypes.bool,

  clearOnEscape: PropTypes.bool,

  disableClearable: PropTypes.bool,

  freeSolo: PropTypes.bool,

  multiple: PropTypes.bool,

  startAdornment: PropTypes.node,

  endAdornment: PropTypes.node,

  id: PropTypes.string,

  sx: PropTypes.object,
};

export default AppAutocomplete;
