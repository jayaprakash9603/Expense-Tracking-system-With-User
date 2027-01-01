import { useEffect, useState, useCallback, useRef } from "react";
import { useLocation, useSearchParams } from "react-router-dom";

export const useSearchHighlight = (options = {}) => {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [highlightedItem, setHighlightedItem] = useState(null);
  const [highlightedSection, setHighlightedSection] = useState(null);
  const highlightTimeoutRef = useRef(null);
  const scrollTimeoutRef = useRef(null);

  const {
    highlightDuration = 3000,
    scrollDelay = 100,
    scrollBehavior = "smooth",
    scrollOffset = -100,
  } = options;

  const getParams = useCallback(() => {
    const section = searchParams.get("section");
    const highlight = searchParams.get("highlight");
    const service = searchParams.get("service");
    return { section, highlight, service };
  }, [searchParams]);

  const scrollToElement = useCallback(
    (elementId) => {
      if (!elementId) return;

      scrollTimeoutRef.current = setTimeout(() => {
        const element = document.getElementById(elementId);
        if (element) {
          const elementPosition = element.getBoundingClientRect().top;
          const offsetPosition =
            elementPosition + window.pageYOffset + scrollOffset;

          element.scrollIntoView({
            behavior: scrollBehavior,
            block: "center",
          });

          const scrollContainer = element.closest(".custom-scrollbar");
          if (scrollContainer) {
            const containerRect = scrollContainer.getBoundingClientRect();
            const elementRect = element.getBoundingClientRect();
            const scrollTop =
              elementRect.top -
              containerRect.top +
              scrollContainer.scrollTop -
              containerRect.height / 2 +
              elementRect.height / 2;

            scrollContainer.scrollTo({
              top: Math.max(0, scrollTop),
              behavior: scrollBehavior,
            });
          }
        }
      }, scrollDelay);
    },
    [scrollBehavior, scrollDelay, scrollOffset],
  );

  const applyHighlight = useCallback(
    (itemId) => {
      if (!itemId) return;

      setHighlightedItem(itemId);

      highlightTimeoutRef.current = setTimeout(() => {
        setHighlightedItem(null);
      }, highlightDuration);
    },
    [highlightDuration],
  );

  useEffect(() => {
    const { section, highlight, service } = getParams();

    if (section) {
      setHighlightedSection(section);
    }

    const scrollTarget = highlight || section || service;

    if (scrollTarget) {

      scrollToElement(`setting-${scrollTarget}`);

      if (highlight) {
        applyHighlight(highlight);
      }
    }

    return () => {
      if (highlightTimeoutRef.current) {
        clearTimeout(highlightTimeoutRef.current);
      }
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [location.search, getParams, scrollToElement, applyHighlight]);

  const isItemHighlighted = useCallback(
    (itemId) => {
      return highlightedItem === itemId;
    },
    [highlightedItem],
  );

  const isSectionHighlighted = useCallback(
    (sectionId) => {
      return highlightedSection === sectionId;
    },
    [highlightedSection],
  );

  const triggerHighlight = useCallback(
    (itemId) => {
      scrollToElement(`setting-${itemId}`);
      applyHighlight(itemId);
    },
    [scrollToElement, applyHighlight],
  );

  const clearHighlights = useCallback(() => {
    setHighlightedItem(null);
    setHighlightedSection(null);
    if (highlightTimeoutRef.current) {
      clearTimeout(highlightTimeoutRef.current);
    }
  }, []);

  const getHighlightStyles = useCallback(
    (itemId, baseColors) => {
      if (highlightedItem !== itemId) return {};

      return {
        backgroundColor: `${baseColors?.primary_accent || "#14b8a6"}25`,
        boxShadow: `0 0 0 2px ${baseColors?.primary_accent || "#14b8a6"}`,
        borderRadius: "12px",
        transform: "scale(1.01)",
        transition: "all 0.3s ease-in-out",
      };
    },
    [highlightedItem],
  );

  const currentParams = getParams();

  return {

    highlightedItem,
    highlightedSection,
    currentParams,

    isItemHighlighted,
    isSectionHighlighted,

    triggerHighlight,
    clearHighlights,
    scrollToElement,

    getHighlightStyles,
  };
};

export const highlightAnimationStyles = `
  @keyframes settingHighlightPulse {
    0% {
      box-shadow: 0 0 0 0 rgba(20, 184, 166, 0.4);
    }
    50% {
      box-shadow: 0 0 0 8px rgba(20, 184, 166, 0);
    }
    100% {
      box-shadow: 0 0 0 0 rgba(20, 184, 166, 0);
    }
  }

  .setting-item-highlighted {
    animation: settingHighlightPulse 1s ease-in-out 2;
    background-color: rgba(20, 184, 166, 0.15) !important;
    border-radius: 12px;
  }

  .setting-section-highlighted {
    animation: settingHighlightPulse 0.8s ease-in-out 1;
  }
`;

export default useSearchHighlight;
