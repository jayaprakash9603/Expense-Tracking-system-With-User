import buildAppTheme from "../../shared/theme/buildAppTheme";
import { applyThemeCssVars } from "../../shared/theme/cssVarsFromTheme";
import { generateThemeTokens, tokensToCssVars } from "../../config/themeTokens";

const TRANSITION_STYLES = `
  *, *::before, *::after {
    transition: background-color 0.2s ease, border-color 0.2s ease, color 0.15s ease;
  }
`;

const TRANSITION_DURATION = 200;

export const injectThemeFromBuilt = (theme, animate = true) => {
  if (animate) {
    const styleId = "theme-transition-styles";
    let transitionStyle = document.getElementById(styleId);

    if (!transitionStyle) {
      transitionStyle = document.createElement("style");
      transitionStyle.id = styleId;
      transitionStyle.textContent = TRANSITION_STYLES;
      document.head.appendChild(transitionStyle);
    }

    setTimeout(() => {
      const style = document.getElementById(styleId);
      if (style) {
        style.remove();
      }
    }, TRANSITION_DURATION);
  }

  applyThemeCssVars(theme);
  updateMetaThemeColor(theme.palette.background.paper);
};

export const injectTheme = (paletteId, mode, animate = true) => {
  const theme = buildAppTheme(mode, paletteId);
  injectThemeFromBuilt(theme, animate);
};

const updateMetaThemeColor = (color) => {
  let metaThemeColor = document.querySelector('meta[name="theme-color"]');

  if (!metaThemeColor) {
    metaThemeColor = document.createElement("meta");
    metaThemeColor.name = "theme-color";
    document.head.appendChild(metaThemeColor);
  }

  metaThemeColor.content = color;
};

export const getSystemPreference = () => {
  if (typeof window === "undefined") return "dark";

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

export const watchSystemPreference = (callback) => {
  if (typeof window === "undefined") return () => {};

  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

  const handler = (e) => {
    callback(e.matches ? "dark" : "light");
  };

  if (mediaQuery.addEventListener) {
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }

  mediaQuery.addListener(handler);
  return () => mediaQuery.removeListener(handler);
};

export const getThemeStyleTag = (paletteId, mode) => {
  const tokens = generateThemeTokens(paletteId, mode);
  const cssVars = tokensToCssVars(tokens);

  const cssString = Object.entries(cssVars)
    .map(([key, value]) => `  ${key}: ${value};`)
    .join("\n");

  return `<style id="theme-variables">
:root {
${cssString}
  color-scheme: ${mode};
}
</style>`;
};

export const clearTheme = () => {
  const root = document.documentElement;

  const computedStyle = getComputedStyle(root);
  const properties = Array.from(computedStyle).filter(
    (prop) => prop.startsWith("--color-")
  );

  properties.forEach((prop) => {
    root.style.removeProperty(prop);
  });

  root.removeAttribute("data-theme-mode");
  root.removeAttribute("data-theme-palette");
};

export const getCurrentTheme = () => {
  const root = document.documentElement;
  const mode = root.getAttribute("data-theme-mode");
  const palette = root.getAttribute("data-theme-palette");

  if (!mode || !palette) return null;

  return { palette, mode };
};

export const supportsCustomProperties = () => {
  return (
    typeof window !== "undefined" &&
    window.CSS &&
    window.CSS.supports &&
    window.CSS.supports("color", "var(--test)")
  );
};

export const injectBaseThemeStyles = () => {
  const styleId = "theme-base-styles";

  if (document.getElementById(styleId)) return;

  const style = document.createElement("style");
  style.id = styleId;
  style.textContent = `

    :root {
      color-scheme: dark;
    }

    ::-webkit-scrollbar {
      width: 8px;
      height: 8px;
    }

    ::-webkit-scrollbar-track {
      background: var(--color-scrollbar-track, #2a2a2a);
    }

    ::-webkit-scrollbar-thumb {
      background: var(--color-scrollbar-thumb, #555555);
      border-radius: 4px;
    }

    ::-webkit-scrollbar-thumb:hover {
      background: var(--color-scrollbar-hover, #777777);
    }

    ::selection {
      background: var(--color-selection-bg, rgba(20, 184, 166, 0.3));
      color: var(--color-selection-text, #ffffff);
    }

    :focus-visible {
      outline: 2px solid var(--color-focus-visible, #14b8a6);
      outline-offset: 2px;
    }

    body {
      background-color: var(--color-secondary-bg, #121212);
      color: var(--color-primary-text, #ffffff);
    }
  `;

  document.head.appendChild(style);
};

export default {
  injectTheme,
  injectThemeFromBuilt,
  getSystemPreference,
  watchSystemPreference,
  getThemeStyleTag,
  clearTheme,
  getCurrentTheme,
  supportsCustomProperties,
  injectBaseThemeStyles,
};
