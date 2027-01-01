export const FINANCE_COLOR_TOKENS = {
  calendar: {

    dark: {
      spending: {
        base: "#ff4d4f",
        icon: "#ff8a8c",
        text: "#ffd1d2",
      },
      income: {
        base: "#06d6a0",
        icon: "#7ff3d8",
        text: "#c9fff3",
      },
    },
    light: {
      spending: {
        base: "#d32f2f",
        icon: "#ef9a9a",
        text: "#7f1d1d",
      },
      income: {
        base: "#2e7d32",
        icon: "#a5d6a7",
        text: "#14532d",
      },
    },
    weekend: {
      dark: { tint: "#94a3b8", alpha: 0.085, header: "#cbd5e1" },
      light: { tint: "#64748b", alpha: 0.07, header: "#475569" },
    },
  },
};

export function getCalendarWeekendTokens(mode = "dark") {
  const key = mode === "light" ? "light" : "dark";
  return FINANCE_COLOR_TOKENS.calendar.weekend[key];
}

export function getFinanceCalendarColors(mode = "dark") {
  const key = mode === "light" ? "light" : "dark";
  return FINANCE_COLOR_TOKENS.calendar[key];
}

export default FINANCE_COLOR_TOKENS;
