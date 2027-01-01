import { useState, useEffect, useCallback } from "react";
import { api } from "../../../config/api";

export function createReportLayoutHook({
  storageKey,
  apiEndpoint,
  defaultSections,
  reportName = "Report",
}) {
  return function useReportLayout() {
    const [sections, setSections] = useState(() => {

      try {
        const stored = localStorage.getItem(storageKey);
        if (stored) {
          const parsed = JSON.parse(stored);

          const merged = parsed.map((savedSection) => {
            const defaultSection = defaultSections.find(
              (s) => s.id === savedSection.id
            );
            return defaultSection
              ? { ...defaultSection, ...savedSection }
              : savedSection;
          });

          defaultSections.forEach((defaultSection) => {
            if (!merged.find((s) => s.id === defaultSection.id)) {
              merged.push(defaultSection);
            }
          });
          return merged;
        }
      } catch (error) {
        console.error(`Failed to load initial ${reportName} layout:`, error);
      }
      return defaultSections;
    });

    const [isLoaded, setIsLoaded] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
      const stored = localStorage.getItem(storageKey);
      if (!stored) {
        const loadFromBackend = async () => {
          try {
            const { data } = await api.get(apiEndpoint);
            if (data && data.layoutConfig) {
              const parsed = JSON.parse(data.layoutConfig);
              const merged = parsed.map((savedSection) => {
                const defaultSection = defaultSections.find(
                  (s) => s.id === savedSection.id
                );
                return defaultSection
                  ? { ...defaultSection, ...savedSection }
                  : savedSection;
              });
              defaultSections.forEach((defaultSection) => {
                if (!merged.find((s) => s.id === defaultSection.id)) {
                  merged.push(defaultSection);
                }
              });
              setSections(merged);
              localStorage.setItem(storageKey, data.layoutConfig);
              console.log(
                `Loaded ${reportName} preferences from backend (fallback)`
              );
            }
          } catch (error) {
            console.error(
              `Failed to load ${reportName} layout from backend:`,
              error
            );
          }
        };
        loadFromBackend();
      }
    }, []);

    const saveLayout = useCallback(
      async (newSections) => {
        setIsSaving(true);
        try {
          const layoutConfig = JSON.stringify(newSections);

          await api.put(apiEndpoint, layoutConfig, {
            headers: { "Content-Type": "text/plain" },
          });

          localStorage.setItem(storageKey, layoutConfig);
          setSections(newSections);
        } catch (error) {
          console.error(`Failed to save ${reportName} layout:`, error);
          setSections(newSections);
          try {
            localStorage.setItem(storageKey, JSON.stringify(newSections));
          } catch (localError) {
            console.error("Failed to save to localStorage:", localError);
          }
        } finally {
          setIsSaving(false);
        }
      },
      [apiEndpoint]
    );

    const toggleSection = useCallback((sectionId) => {
      setSections((prev) =>
        prev.map((section) =>
          section.id === sectionId
            ? { ...section, visible: !section.visible }
            : section
        )
      );
    }, []);

    const reorderSections = useCallback((newOrder) => {
      setSections(newOrder);
    }, []);

    const resetLayout = useCallback(async () => {
      setIsSaving(true);
      try {
        await api.delete(apiEndpoint);
        localStorage.removeItem(storageKey);
        setSections(defaultSections);
        console.log(`Reset ${reportName} layout to default`);
      } catch (error) {
        console.error(`Failed to reset ${reportName} layout:`, error);
        setSections(defaultSections);
        localStorage.removeItem(storageKey);
      } finally {
        setIsSaving(false);
      }
    }, []);

    const visibleSections = sections.filter((s) => s.visible);

    return {
      sections,
      visibleSections,
      isLoaded,
      isSaving,
      toggleSection,
      reorderSections,
      saveLayout,
      resetLayout,
    };
  };
}

export default createReportLayoutHook;
