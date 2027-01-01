import React from "react";
import { Popover } from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateCalendar } from "@mui/x-date-pickers/DateCalendar";
import { useTheme } from "../../hooks/useTheme";

const DatePickerPopover = ({
  open,
  anchorEl,
  onClose,
  value,
  onChange,
  format = "DD/MM/YYYY",
  availableDates = null,
  minDate = null,
  maxDate = null,
  onMonthChange,
  anchorOrigin = {
    vertical: "bottom",
    horizontal: "center",
  },
  transformOrigin = {
    vertical: "top",
    horizontal: "center",
  },
}) => {
  const { colors } = useTheme();

  const shouldDisableDate = (date) => {
    if (!availableDates || availableDates.length === 0) return false;
    const dateString = date.format("YYYY-MM-DD");
    return !availableDates.includes(dateString);
  };

  return (
    <Popover
      open={open}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={anchorOrigin}
      transformOrigin={transformOrigin}
      sx={{
        "& .MuiPopover-paper": {
          padding: "16px",
          background: colors.primary_bg,
          border: "1px solid var(--color-border-color)",
          borderRadius: "12px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
        },
      }}
    >
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DateCalendar
          value={value}
          onChange={onChange}
          onMonthChange={onMonthChange}
          shouldDisableDate={shouldDisableDate}
          minDate={minDate}
          maxDate={maxDate}
          sx={{
            "& .MuiPickersDay-root": {
              color: "var(--color-primary-text)",
              "&.Mui-selected": {
                background: colors.primary_accent,
                color: colors.button_text,
                "&:hover": {
                  background: colors.primary_accent,
                },
              },
              "&:hover": {
                background: `${colors.primary_accent}30`,
              },
              "&.Mui-disabled": {
                color: `${colors.secondary_text}60`,
                textDecoration: "line-through",
                opacity: 0.4,
              },
            },
            "& .MuiPickersCalendarHeader-label": {
              color: "var(--color-primary-text)",
            },
            "& .MuiDayCalendar-weekDayLabel": {
              color: "var(--color-secondary-text)",
            },
            "& .MuiIconButton-root": {
              color: "var(--color-primary-text)",
              "&:hover": {
                background: `${colors.primary_accent}20`,
              },
              "&.Mui-disabled": {
                color: `${colors.secondary_text}40`,
                opacity: 0.3,
              },
            },
          }}
        />
      </LocalizationProvider>
    </Popover>
  );
};

export default DatePickerPopover;
