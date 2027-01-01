import React from "react";
import PropTypes from "prop-types";
import { Checkbox as MuiCheckbox, FormControlLabel } from "@mui/material";

const ACCENT = "var(--color-primary-accent, #00dac6)";
const MUTED = "var(--color-secondary-text, #aaa)";

const AppCheckbox = React.forwardRef(
  (
    {
      label,
      checked,
      defaultChecked,
      indeterminate = false,
      onChange,
      disabled = false,
      size = "medium",
      color,
      name,
      id,
      inputProps,
      labelPlacement = "end",
      sx = {},
      labelSx = {},
      ...restProps
    },
    ref,
  ) => {
    const accent = color || ACCENT;

    const checkbox = (
      <MuiCheckbox
        ref={ref}
        checked={checked}
        defaultChecked={defaultChecked}
        indeterminate={indeterminate}
        onChange={onChange}
        disabled={disabled}
        size={size}
        name={name}
        id={id}
        inputProps={inputProps}
        sx={{
          color: MUTED,
          padding: size === "small" ? "4px" : "6px",
          "&.Mui-checked, &.MuiCheckbox-indeterminate": { color: accent },
          "&.Mui-disabled": { opacity: 0.5 },
          "&:hover": { backgroundColor: "transparent" },
          ...sx,
        }}
        {...restProps}
      />
    );

    if (!label) return checkbox;

    return (
      <FormControlLabel
        control={checkbox}
        label={label}
        labelPlacement={labelPlacement}
        disabled={disabled}
        sx={{
          m: 0,
          gap: 0.5,
          "& .MuiFormControlLabel-label": {
            color: "var(--color-primary-text)",
            fontSize: "0.875rem",
            ...labelSx,
          },
        }}
      />
    );
  },
);

AppCheckbox.displayName = "AppCheckbox";

export const AppGridCheckbox = React.forwardRef(

  ({ color, ...props }, ref) => (
    <AppCheckbox ref={ref} size="small" {...props} />
  ),
);
AppGridCheckbox.displayName = "AppGridCheckbox";

AppCheckbox.propTypes = {

  label: PropTypes.node,

  checked: PropTypes.bool,

  defaultChecked: PropTypes.bool,

  indeterminate: PropTypes.bool,

  onChange: PropTypes.func,
  disabled: PropTypes.bool,
  size: PropTypes.oneOf(["small", "medium"]),

  color: PropTypes.string,
  name: PropTypes.string,
  id: PropTypes.string,
  inputProps: PropTypes.object,
  labelPlacement: PropTypes.oneOf(["end", "start", "top", "bottom"]),
  sx: PropTypes.object,
  labelSx: PropTypes.object,
};

export default AppCheckbox;
