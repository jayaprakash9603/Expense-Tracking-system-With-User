import { generateShades, generateMuiColor, lighten, darken } from "../utils/theme/colorUtils";
import { SEMANTIC } from "../shared/theme/tokens";

export const COLOR_PALETTES = {
  teal: {
    id: "teal",
    name: "Teal",
    description: "Default theme - calm and professional",
    primary: "#14b8a6",
    secondary: "#06b6d4",
    accent: "#00DAC6",

    iconFilter: {
      dark: "invert(44%) sepia(97%) saturate(1671%) hue-rotate(160deg) brightness(92%) contrast(101%)",
      light: "invert(61%) sepia(55%) saturate(654%) hue-rotate(130deg) brightness(91%) contrast(90%)",
    },
  },
  blue: {
    id: "blue",
    name: "Blue",
    description: "Trust and reliability",
    primary: "#2196f3",
    secondary: "#1976d2",
    accent: "#64b5f6",
    iconFilter: {
      dark: "invert(55%) sepia(65%) saturate(2000%) hue-rotate(196deg) brightness(103%) contrast(96%)",
      light: "invert(45%) sepia(98%) saturate(2000%) hue-rotate(196deg) brightness(95%) contrast(96%)",
    },
  },
  purple: {
    id: "purple",
    name: "Purple",
    description: "Creative and premium",
    primary: "#9c27b0",
    secondary: "#7b1fa2",
    accent: "#ce93d8",
    iconFilter: {
      dark: "invert(60%) sepia(30%) saturate(1500%) hue-rotate(250deg) brightness(95%) contrast(90%)",
      light: "invert(20%) sepia(70%) saturate(4000%) hue-rotate(278deg) brightness(88%) contrast(120%)",
    },
  },
  indigo: {
    id: "indigo",
    name: "Indigo",
    description: "Deep and sophisticated",
    primary: "#5b7fff",
    secondary: "#3f51b5",
    accent: "#7986cb",
    iconFilter: {
      dark: "invert(52%) sepia(81%) saturate(3600%) hue-rotate(218deg) brightness(98%) contrast(101%)",
      light: "invert(30%) sepia(80%) saturate(3000%) hue-rotate(225deg) brightness(85%) contrast(100%)",
    },
  },
  orange: {
    id: "orange",
    name: "Orange",
    description: "Energy and warmth",
    primary: "#ff9800",
    secondary: "#f57c00",
    accent: "#ffb74d",
    iconFilter: {
      dark: "invert(62%) sepia(60%) saturate(1900%) hue-rotate(2deg) brightness(103%) contrast(105%)",
      light: "invert(55%) sepia(90%) saturate(2000%) hue-rotate(10deg) brightness(95%) contrast(100%)",
    },
  },
  pink: {
    id: "pink",
    name: "Pink",
    description: "Modern and bold",
    primary: "#e91e63",
    secondary: "#c2185b",
    accent: "#f48fb1",
    iconFilter: {
      dark: "invert(70%) sepia(30%) saturate(1500%) hue-rotate(300deg) brightness(100%) contrast(95%)",
      light: "invert(21%) sepia(98%) saturate(4566%) hue-rotate(329deg) brightness(96%) contrast(94%)",
    },
  },
  green: {
    id: "green",
    name: "Green",
    description: "Growth and finance",
    primary: "#4caf50",
    secondary: "#388e3c",
    accent: "#81c784",
    iconFilter: {
      dark: "invert(68%) sepia(53%) saturate(532%) hue-rotate(79deg) brightness(93%) contrast(88%)",
      light: "invert(50%) sepia(50%) saturate(600%) hue-rotate(80deg) brightness(90%) contrast(90%)",
    },
  },
  red: {
    id: "red",
    name: "Red",
    description: "Bold and energetic",
    primary: "#f44336",
    secondary: "#d32f2f",
    accent: "#ef5350",
    iconFilter: {
      dark: "invert(43%) sepia(95%) saturate(2800%) hue-rotate(346deg) brightness(103%) contrast(93%)",
      light: "invert(30%) sepia(95%) saturate(3000%) hue-rotate(350deg) brightness(95%) contrast(95%)",
    },
  },
  amber: {
    id: "amber",
    name: "Amber",
    description: "Warm and inviting",
    primary: "#ffc107",
    secondary: "#ffa000",
    accent: "#ffd54f",
    iconFilter: {
      dark: "invert(85%) sepia(97%) saturate(1300%) hue-rotate(350deg) brightness(103%) contrast(101%)",
      light: "invert(70%) sepia(90%) saturate(1500%) hue-rotate(355deg) brightness(95%) contrast(100%)",
    },
  },
  cyan: {
    id: "cyan",
    name: "Cyan",
    description: "Fresh and clean",
    primary: "#00bcd4",
    secondary: "#0097a7",
    accent: "#4dd0e1",
    iconFilter: {
      dark: "invert(66%) sepia(91%) saturate(2400%) hue-rotate(148deg) brightness(90%) contrast(102%)",
      light: "invert(55%) sepia(80%) saturate(2000%) hue-rotate(150deg) brightness(85%) contrast(100%)",
    },
  },
};

export const getIconFilterForPalette = (paletteId, mode, isActive = false) => {
  const palette = COLOR_PALETTES[paletteId] || COLOR_PALETTES.teal;

  if (!isActive) {

    return mode === "dark"
      ? "invert(100%)"
      : "invert(7%) sepia(6%) saturate(266%) hue-rotate(202deg) brightness(96%) contrast(93%)";
  }

  return palette.iconFilter?.[mode] || palette.iconFilter?.dark || COLOR_PALETTES.teal.iconFilter.dark;
};

export const SEMANTIC_COLORS = {
  success: {
    main: SEMANTIC.success,
    light: SEMANTIC.successLight,
    dark: SEMANTIC.successDark,
    contrastText: "#ffffff",
  },
  warning: {
    main: SEMANTIC.warning,
    light: SEMANTIC.warningLight,
    dark: SEMANTIC.warningDark,
    contrastText: "#000000",
  },
  error: {
    main: SEMANTIC.error,
    light: SEMANTIC.errorLight,
    dark: SEMANTIC.errorDark,
    contrastText: "#ffffff",
  },
  info: {
    main: SEMANTIC.info,
    light: SEMANTIC.infoLight,
    dark: SEMANTIC.infoDark,
    contrastText: "#ffffff",
  },
};

export const getExpandedPalette = (paletteId) => {
  const palette = COLOR_PALETTES[paletteId] || COLOR_PALETTES.teal;

  return {
    ...palette,
    primaryShades: generateShades(palette.primary),
    secondaryShades: generateShades(palette.secondary),
    primaryMui: generateMuiColor(palette.primary),
    secondaryMui: generateMuiColor(palette.secondary),
    ...SEMANTIC_COLORS,
  };
};

export const getDarkSurfaces = (palette) => {
  return {
    background: {
      default: "#121212",
      paper: "#1b1b1b",
      elevated: "#242424",
    },
    surface: {
      level0: "#121212",
      level1: "#1b1b1b",
      level2: "#222222",
      level3: "#282828",
      level4: "#2e2e2e",
      hover: "#28282a",
    },
    text: {
      primary: "#ffffff",
      secondary: "rgba(255, 255, 255, 0.7)",
      disabled: "rgba(255, 255, 255, 0.5)",
      hint: "rgba(255, 255, 255, 0.5)",
    },
    divider: "rgba(255, 255, 255, 0.12)",
    border: {
      default: "#333333",
      light: "#28282a",
      focus: palette.primary,
    },
    action: {
      active: "rgba(255, 255, 255, 0.56)",
      hover: "rgba(255, 255, 255, 0.08)",
      selected: "rgba(255, 255, 255, 0.16)",
      disabled: "rgba(255, 255, 255, 0.3)",
      disabledBackground: "rgba(255, 255, 255, 0.12)",
      focus: "rgba(255, 255, 255, 0.12)",
    },
  };
};

export const getLightSurfaces = (palette) => {
  return {
    background: {
      default: "#ffffff",
      paper: "#F8FAFC",
      elevated: "#fafafa",
    },
    surface: {
      level0: "#ffffff",
      level1: "#F8FAFC",
      level2: "#F1F5F9",
      level3: "#E2E8F0",
      level4: "#DDE3EA",
      hover: "#EEF2F7",
    },
    text: {
      primary: "#1a1a1a",
      secondary: "rgba(0, 0, 0, 0.6)",
      disabled: "rgba(0, 0, 0, 0.38)",
      hint: "rgba(0, 0, 0, 0.38)",
    },
    divider: "rgba(0, 0, 0, 0.12)",
    border: {
      default: "#DDE3EA",
      light: "#EEF2F7",
      focus: palette.primary,
    },
    action: {
      active: "rgba(0, 0, 0, 0.54)",
      hover: "rgba(0, 0, 0, 0.04)",
      selected: "rgba(0, 0, 0, 0.08)",
      disabled: "rgba(0, 0, 0, 0.26)",
      disabledBackground: "rgba(0, 0, 0, 0.12)",
      focus: "rgba(0, 0, 0, 0.12)",
    },
  };
};

export const getSurfaceColors = (palette, mode) => {
  return mode === "dark" ? getDarkSurfaces(palette) : getLightSurfaces(palette);
};

export const getAvailablePalettes = () => Object.keys(COLOR_PALETTES);

export const getPaletteOptions = () => {
  return Object.values(COLOR_PALETTES).map((palette) => ({
    id: palette.id,
    name: palette.name,
    description: palette.description,
    primary: palette.primary,
    secondary: palette.secondary,
  }));
};

export default {
  COLOR_PALETTES,
  SEMANTIC_COLORS,
  getExpandedPalette,
  getDarkSurfaces,
  getLightSurfaces,
  getSurfaceColors,
  getAvailablePalettes,
  getPaletteOptions,
};
