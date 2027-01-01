import React from "react";
import { TextField, InputAdornment, Grid } from "@mui/material";
import { AppSelect } from "./ui";
import { LocalizationProvider, DatePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import PropTypes from "prop-types";
import { useTheme } from "../hooks/useTheme";

const ReusableFilterField = ({
  type = "text",
  label = "",
  value = "",
  onChange,
  placeholder = "",
  options = [],
  startAdornment = null,
  endAdornment = null,
  inputProps = {},
  InputProps = {},
  fullWidth = true,
  size = "medium",
  required = false,
  disabled = false,
  sx = {},
  gridProps = null,
  ...restProps
}) => {
  const { colors, mode } = useTheme();

  const getBaseFieldStyles = () => ({
    "& .MuiOutlinedInput-root": {
      minHeight: 56,
      bgcolor: colors.secondary_bg,
      borderRadius: 2,
      "& fieldset": {
        borderColor: "var(--color-border-color)",
        borderWidth: "1px",
        borderStyle: "solid",
      },
      "&:hover fieldset": {
        borderColor: "#00dac6",
        borderWidth: "1px",
        borderStyle: "solid",
      },
      "&.Mui-focused fieldset": {
        borderColor: "#00dac6",
        borderWidth: "2px",
        borderStyle: "solid",
      },
    },
    "& .MuiInputBase-input": {
      color: "var(--color-primary-text)",
    },
    "& .MuiInputLabel-root": {
      color: "var(--color-secondary-text)",
      "&.Mui-focused": {
        color: "#00dac6",
      },
    },
    "& .MuiSelect-icon": {
      color: "var(--color-primary-text)",
    },
    ...sx,
  });

  const mergedInputProps = {
    ...InputProps,
    ...(startAdornment && {
      startAdornment: (
        <InputAdornment position="start">{startAdornment}</InputAdornment>
      ),
    }),
    ...(endAdornment && {
      endAdornment: <InputAdornment position="end">{endAdornment}</InputAdornment>,
    }),
  };

  const renderTextField = () => (
    <TextField
      size={size}
      label={label}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      fullWidth={fullWidth}
      required={required}
      disabled={disabled}
      sx={getBaseFieldStyles()}
      InputProps={mergedInputProps}
      inputProps={inputProps}
      {...restProps}
    />
  );

  const renderDatePicker = () => (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <DatePicker
        label={label}
        value={value ? dayjs(value) : null}
        onChange={(newValue) => {
          if (newValue) {
            const formatted = dayjs(newValue).format("YYYY-MM-DD");
            onChange({ target: { value: formatted } });
          } else {
            onChange({ target: { value: "" } });
          }
        }}
        disabled={disabled}
        sx={{
          width: fullWidth ? "100%" : "auto",
          "& .MuiOutlinedInput-root": {
            minHeight: 48,
            bgcolor: colors.secondary_bg,
            borderRadius: 2,
            "& fieldset": {
              borderColor: "var(--color-border-color)",
              borderWidth: "1px",
              borderStyle: "solid",
            },
            "&:hover fieldset": {
              borderColor: "#00dac6",
              borderWidth: "1px",
              borderStyle: "solid",
            },
            "&.Mui-focused fieldset": {
              borderColor: "#00dac6",
              borderWidth: "2px",
              borderStyle: "solid",
            },
          },
          "& .MuiInputBase-input": {
            color: "var(--color-primary-text)",
          },
          "& .MuiInputLabel-root": {
            color: "var(--color-secondary-text)",
            "&.Mui-focused": {
              color: "#00dac6",
            },
          },
          "& .MuiSvgIcon-root": {
            color: "#00dac6",
          },
          ...sx,
        }}
        slotProps={{
          textField: {
            size: size,
            variant: "outlined",
            fullWidth: fullWidth,
            required: required,
          },
        }}
        format="DD/MM/YYYY"
        {...restProps}
      />
    </LocalizationProvider>
  );

  const renderSelect = () => (
    <AppSelect
      label={label}
      value={value}
      onChange={onChange}
      options={options}
      size={size}
      fullWidth={fullWidth}
      required={required}
      disabled={disabled}
      startAdornment={
        startAdornment ? (
          <InputAdornment position="start">{startAdornment}</InputAdornment>
        ) : undefined
      }
      sx={{
        "& .MuiInputBase-root": {
          minHeight: 56,
        },
        ...sx,
      }}
      {...restProps}
    />
  );

  const renderField = () => {
    if (type === "select") {
      return renderSelect();
    }
    if (type === "date") {
      return renderDatePicker();
    }
    return renderTextField();
  };

  if (gridProps) {
    return (
      <Grid item {...gridProps}>
        {renderField()}
      </Grid>
    );
  }

  return renderField();
};

ReusableFilterField.propTypes = {
  type: PropTypes.oneOf(["text", "number", "date", "select"]),
  label: PropTypes.string,
  value: PropTypes.any,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.any.isRequired,
      label: PropTypes.string.isRequired,
    })
  ),
  startAdornment: PropTypes.node,
  endAdornment: PropTypes.node,
  inputProps: PropTypes.object,
  InputProps: PropTypes.object,
  fullWidth: PropTypes.bool,
  size: PropTypes.oneOf(["small", "medium"]),
  required: PropTypes.bool,
  disabled: PropTypes.bool,
  sx: PropTypes.object,
  gridProps: PropTypes.object,
};

export default ReusableFilterField;
