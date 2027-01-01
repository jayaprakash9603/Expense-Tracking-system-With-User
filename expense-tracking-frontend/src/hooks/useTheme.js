import { useSelector, useDispatch } from "react-redux";
import { useMemo, useCallback, useEffect } from "react";
import { generateThemeTokens } from "../config/themeTokens";
import { COLOR_PALETTES, getPaletteOptions, getIconFilterForPalette } from "../config/colorPalettes";
import {
  BRAND_GRADIENT_COLORS
} from "../config/themeConfig";
import {
  toggleTheme,
  setTheme,
  setPalette,
  setThemeFull,
  setSystemPreference,
  resetTheme
} from "../Redux/Theme/theme.actions";
import {
  injectTheme,
  watchSystemPreference
} from "../utils/theme/themeInjector";
import { isFeatureEnabledInState, FEATURE_KEYS } from "../config/featureCatalog";

export const useTheme = () => {
  const dispatch = useDispatch();
  const { mode, palette, useSystemPreference } = useSelector(
    (state) => state.theme || {}
  );
  const featureFlags = useSelector((state) => state.featureFlags);

  const themeLocked = !isFeatureEnabledInState(
    featureFlags,
    FEATURE_KEYS.THEME_CUSTOMIZATION
  );

  const currentMode = themeLocked ? "dark" : (mode || "dark");
  const currentPalette = palette || "teal";

  const colors = useMemo(
    () => generateThemeTokens(currentPalette, currentMode),
    [currentPalette, currentMode]
  );

  const paletteInfo = useMemo(
    () => COLOR_PALETTES[currentPalette] || COLOR_PALETTES.teal,
    [currentPalette]
  );

  const availablePalettes = useMemo(() => getPaletteOptions(), []);

  useEffect(() => {
    injectTheme(currentPalette, currentMode);
  }, [currentPalette, currentMode]);

  useEffect(() => {
    if (themeLocked || !useSystemPreference) return;

    const cleanup = watchSystemPreference((newMode) => {
      dispatch(setTheme(newMode));
    });

    return cleanup;
  }, [themeLocked, useSystemPreference, dispatch]);

  useEffect(() => {
    if (themeLocked && mode !== "dark") {
      dispatch(setTheme("dark"));
    }
  }, [themeLocked, mode, dispatch]);

  const setMode = useCallback(
    (newMode) => {
      if (themeLocked) return;
      dispatch(setTheme(newMode));
    },
    [dispatch, themeLocked],
  );

  const setPaletteId = useCallback(
    (paletteId) => {
      if (themeLocked) return;
      dispatch(setPalette(paletteId));
    },
    [dispatch, themeLocked],
  );

  const toggle = useCallback(() => {
    if (themeLocked) return;
    dispatch(toggleTheme());
  }, [dispatch, themeLocked]);

  const setFull = useCallback(
    (newMode, paletteId) => {
      if (themeLocked) return;
      dispatch(setThemeFull(newMode, paletteId));
    },
    [dispatch, themeLocked],
  );

  const setUseSystem = useCallback(
    (useSystem) => {
      if (themeLocked) return;
      dispatch(setSystemPreference(useSystem));
    },
    [dispatch, themeLocked],
  );

  const reset = useCallback(() => {
    if (themeLocked) return;
    dispatch(resetTheme());
  }, [dispatch, themeLocked]);

  return {

    mode: currentMode,
    palette: currentPalette,
    colors,
    useSystemPreference: Boolean(useSystemPreference),
    themeLocked,

    paletteInfo,
    availablePalettes,

    getIconFilter: (isActive = false) => getIconFilterForPalette(currentPalette, currentMode, isActive),
    brandColors: BRAND_GRADIENT_COLORS,

    setMode,
    setPaletteId,
    toggle,
    setFull,
    setUseSystem,
    reset,
  };
};

export default useTheme;
