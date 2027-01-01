import React from "react";
import { TextField as MuiTextField } from "@mui/material";
import PropTypes from "prop-types";
import { useTheme } from "../../../hooks/useTheme";

const AppTextField = React.forwardRef(
  (
    {
      value,
      onChange,
      placeholder = "",
      error = false,
      helperText = "",
      disabled = false,
      size = "medium",
      variant = "outlined",
      sx = {},
      InputProps = {},
      inputProps = {},
      multiline = false,
      rows,
      maxRows,
      type = "text",
      fullWidth = true,
      id,
      name,
      autoFocus = false,
      required = false,
      label,
      maxWidth = "100%",
      ...restProps
    },
    ref,
  ) => {
    const { colors } = useTheme();

    const sizeConfig = {
      small: {
        height: "40px",
        fontSize: "14px",
      },
      medium: {
        height: "48px",
        fontSize: "15px",
      },
      large: {
        height: "56px",
        fontSize: "16px",
      },
    };

    const currentSize = sizeConfig[size] || sizeConfig.medium;

    const bgColor = colors.active_bg || colors.secondary_bg || "#29282b";
    const textColor = colors.primary_text || "#fff";
    const borderColor = colors.border_color || "rgb(75, 85, 99)";
    const focusBorderColor = colors.primary_accent || "#00dac6";
    const errorBorderColor = colors.error || "#ff4d4f";
    const placeholderColor =
      colors.placeholder_text || colors.secondary_text || "#9ca3af";

    const defaultSx = {
      width: fullWidth ? "100%" : "auto",
      maxWidth: maxWidth,
      "& .MuiInputBase-root": {
        backgroundColor: "transparent",
        color: textColor,
        height: !multiline ? currentSize.height : "auto",
        fontSize: currentSize.fontSize,
        borderRadius: "8px",
      },
      "& .MuiInputBase-input": {
        color: textColor,
        backgroundColor: "transparent",
        "&::placeholder": {
          color: placeholderColor,
          opacity: 1,
        },
      },
      "& .MuiOutlinedInput-root": {
        "& fieldset": {
          borderColor: error ? errorBorderColor : borderColor,
          borderWidth: error ? "2px" : "1px",
        },
        "&:hover fieldset": {
          borderColor: error ? errorBorderColor : borderColor,
        },
        "&.Mui-focused fieldset": {
          borderColor: error ? errorBorderColor : focusBorderColor,
          borderWidth: "2px",
        },
        "&.Mui-disabled": {
          backgroundColor: colors.disabled_bg || "#333",
          "& fieldset": {
            borderColor: colors.disabled_border || "#444",
          },
        },
      },
      "& .MuiInputLabel-root": {
        color: "var(--color-secondary-text)" || placeholderColor,
        "&.Mui-focused": {
          color: error ? errorBorderColor : focusBorderColor,
        },
        "&.Mui-error": {
          color: errorBorderColor,
        },
      },
      "& .MuiFormHelperText-root": {
        color: error ? errorBorderColor : colors.secondary_text || textColor,
        marginLeft: 0,
        fontSize: "0.75rem",
      },
      ...sx,
    };

    return (
      <MuiTextField
        ref={ref}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        error={error}
        helperText={helperText}
        disabled={disabled}
        size={size === "large" ? "medium" : size}
        variant={variant}
        sx={defaultSx}
        InputProps={InputProps}
        inputProps={inputProps}
        multiline={multiline}
        rows={rows}
        maxRows={maxRows}
        type={type}
        fullWidth={fullWidth}
        id={id}
        name={name}
        autoFocus={autoFocus}
        required={required}
        label={label}
        {...restProps}
      />
    );
  },
);

AppTextField.displayName = "AppTextField";

AppTextField.propTypes = {

  value: PropTypes.any,

  onChange: PropTypes.func,

  placeholder: PropTypes.string,

  error: PropTypes.bool,

  helperText: PropTypes.string,

  disabled: PropTypes.bool,

  size: PropTypes.oneOf(["small", "medium", "large"]),

  variant: PropTypes.oneOf(["outlined", "filled", "standard"]),

  sx: PropTypes.object,

  InputProps: PropTypes.object,

  inputProps: PropTypes.object,

  multiline: PropTypes.bool,

  rows: PropTypes.number,

  maxRows: PropTypes.number,

  type: PropTypes.string,

  fullWidth: PropTypes.bool,

  id: PropTypes.string,

  name: PropTypes.string,

  autoFocus: PropTypes.bool,

  required: PropTypes.bool,

  label: PropTypes.string,

  maxWidth: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

export default AppTextField;
