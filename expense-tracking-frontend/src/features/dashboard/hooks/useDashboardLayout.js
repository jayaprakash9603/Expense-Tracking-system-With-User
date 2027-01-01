import { useState, useEffect, useCallback } from "react";
import { api } from "../../../config/api";

const STORAGE_KEY = "dashboard_layout_config";

const DEFAULT_SECTIONS = [
  { id: "metrics", name: "Key Metrics", visible: true, type: "full" },
  { id: "daily-spending", name: "Daily Spending", visible: true, type: "full" },
  { id: "quick-access", name: "Quick Access", visible: true, type: "full" },
  {
    id: "summary-overview",
    name: "Summary Overview",
    visible: true,
    type: "half",
  },
  {
    id: "category-breakdown",
    name: "Category Breakdown",
    visible: true,
    type: "half",
  },
  { id: "monthly-trend", name: "Monthly Trend", visible: true, type: "half" },
  {
    id: "payment-methods",
    name: "Payment Methods",
    visible: true,
    type: "half",
  },
  {
    id: "recent-transactions",
    name: "Recent Transactions",
    visible: true,
    type: "bottom",
  },
  {
    id: "budget-overview",
    name: "Budget Overview",
    visible: true,
    type: "bottom",
  },
];

export function useDashboardLayout() {
  const [sections, setSections] = useState(() => {

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);

        const merged = parsed.map((savedSection) => {
          const defaultSection = DEFAULT_SECTIONS.find(
            (s) => s.id === savedSection.id
          );
          return defaultSection
            ? { ...defaultSection, ...savedSection }
            : savedSection;
        });

        DEFAULT_SECTIONS.forEach((defaultSection) => {
          if (!merged.find((s) => s.id === defaultSection.id)) {
            merged.push(defaultSection);
          }
        });
        return merged;
      }
    } catch (error) {
      console.error("Failed to load initial dashboard layout:", error);
    }
    return DEFAULT_SECTIONS;
  });

  const [isLoaded, setIsLoaded] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {

      const loadFromBackend = async () => {
        try {
          const { data } = await api.get("/api/user/report-preferences/dashboard");
          if (data && data.layoutConfig) {
            const parsed = JSON.parse(data.layoutConfig);

            const merged = parsed.map((savedSection) => {
              const defaultSection = DEFAULT_SECTIONS.find(
                (s) => s.id === savedSection.id
              );
              return defaultSection
                ? { ...defaultSection, ...savedSection }
                : savedSection;
            });

            DEFAULT_SECTIONS.forEach((defaultSection) => {
              if (!merged.find((s) => s.id === defaultSection.id)) {
                merged.push(defaultSection);
              }
            });
            setSections(merged);
            localStorage.setItem(STORAGE_KEY, data.layoutConfig);
            console.log("Loaded dashboard preferences from backend (fallback)");
          }
        } catch (error) {
          console.error("Failed to load dashboard layout from backend:", error);
        }
      };
      loadFromBackend();
    }
  }, []);

  const saveLayout = useCallback(async (newSections) => {
    setIsSaving(true);
    try {
      const layoutConfig = JSON.stringify(newSections);

      await api.put("/api/user/report-preferences/dashboard", layoutConfig, {
        headers: {
          "Content-Type": "text/plain",
        },
      });

      localStorage.setItem(STORAGE_KEY, layoutConfig);

      setSections(newSections);
    } catch (error) {
      console.error("Failed to save dashboard layout:", error);

      setSections(newSections);

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newSections));
      } catch (localError) {
        console.error("Failed to save to localStorage:", localError);
      }
    } finally {
      setIsSaving(false);
    }
  }, []);

  const toggleSection = useCallback(
    (sectionId) => {
      setSections((current) => {
        const updated = current.map((section) =>
          section.id === sectionId
            ? { ...section, visible: !section.visible }
            : section
        );
        saveLayout(updated);
        return updated;
      });
    },
    [saveLayout]
  );

  const reorderSections = useCallback(
    (startIndex, endIndex) => {
      setSections((current) => {
        const result = Array.from(current);
        const [removed] = result.splice(startIndex, 1);
        result.splice(endIndex, 0, removed);
        saveLayout(result);
        return result;
      });
    },
    [saveLayout]
  );

  const resetLayout = useCallback(async () => {
    setIsSaving(true);
    try {

      await api.delete("/api/user/report-preferences/dashboard");

      localStorage.removeItem(STORAGE_KEY);

      setSections(DEFAULT_SECTIONS);
    } catch (error) {
      console.error("Failed to reset dashboard layout:", error);

      setSections(DEFAULT_SECTIONS);
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (localError) {
        console.error("Failed to remove from localStorage:", localError);
      }
    } finally {
      setIsSaving(false);
    }
  }, []);

  const visibleSections = sections.filter((s) => s.visible);

  const getFullWidthSections = () =>
    visibleSections.filter((s) => s.type === "full");
  const getHalfWidthSections = () =>
    visibleSections.filter((s) => s.type === "half");
  const getBottomSections = () =>
    visibleSections.filter((s) => s.type === "bottom");

  return {
    sections,
    visibleSections,
    isLoaded,
    isSaving,
    toggleSection,
    reorderSections,
    resetLayout,
    saveLayout,
    getFullWidthSections,
    getHalfWidthSections,
    getBottomSections,
  };
}
