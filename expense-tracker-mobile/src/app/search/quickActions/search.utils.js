import { resolveSearchIcon } from "@/shared/components/search/command-palette/data/searchIcons";
import { QUICK_ACTIONS } from "./data";
import { SEARCH_MODES, SEARCH_TYPES, SECTION_LABELS, TYPE_ICONS } from "./constants";

export const getRouteForResult = (type, id) => {
  const routes = {
    [SEARCH_TYPES.EXPENSE]: `/expenses/view/${id}`,
    [SEARCH_TYPES.BUDGET]: `/budget/report/${id}`,
    [SEARCH_TYPES.CATEGORY]: `/category-flow/view/${id}`,
    [SEARCH_TYPES.BILL]: `/bill/edit/${id}`,
    [SEARCH_TYPES.PAYMENT_METHOD]: `/payment-method/edit/${id}`,
    [SEARCH_TYPES.FRIEND]: `/friends/expenses/${id}`,
    [SEARCH_TYPES.USER]: `/admin/users`,
  };
  return routes[type] || "/dashboard";
};

export const fuzzyMatch = (text, pattern) => {
  if (!pattern) return { matches: true, score: 0, indices: [] };
  if (!text) return { matches: false, score: Infinity, indices: [] };

  const textLower = text.toLowerCase();
  const patternLower = pattern.toLowerCase();

  let patternIdx = 0;
  let score = 0;
  let lastMatchIdx = -1;
  let consecutiveBonus = 0;
  const indices = [];

  for (let i = 0; i < textLower.length && patternIdx < patternLower.length; i++) {
    if (textLower[i] === patternLower[patternIdx]) {
      indices.push(i);

      if (lastMatchIdx === i - 1) {
        consecutiveBonus += 1;
      }

      if (i === 0 || /[\s\-_]/.test(text[i - 1])) {
        score -= 10;
      }

      if (lastMatchIdx >= 0) {
        score += i - lastMatchIdx - 1;
      }
      lastMatchIdx = i;
      patternIdx++;
    }
  }

  if (patternIdx !== patternLower.length) {
    return { matches: false, score: Infinity, indices: [] };
  }

  score -= consecutiveBonus * 5;

  return { matches: true, score, indices };
};

const filterByMode = (actions, currentMode = SEARCH_MODES.USER) => {
  return actions.filter((action) => {
    const actionMode = action.mode || SEARCH_MODES.USER;
    return actionMode === SEARCH_MODES.BOTH || actionMode === currentMode;
  });
};

export const searchQuickActions = (query, currentMode = SEARCH_MODES.USER) => {

  const modeFilteredActions = filterByMode(QUICK_ACTIONS, currentMode);

  if (!query || !query.trim()) {

    return modeFilteredActions
      .filter((action) => action.priority <= 1)
      .sort((a, b) => a.priority - b.priority)
      .slice(0, 8);
  }

  const queryLower = query.toLowerCase().trim();

  return modeFilteredActions
    .map((action) => {

      const titleMatch = fuzzyMatch(action.title, queryLower);

      const keywordMatches = action.keywords.map((kw) => fuzzyMatch(kw, queryLower));
      const bestKeywordMatch = keywordMatches.reduce(
        (best, current) => (current.score < best.score ? current : best),
        { matches: false, score: Infinity },
      );

      const subtitleMatch = fuzzyMatch(action.subtitle, queryLower);

      let bestMatch = { matches: false, score: Infinity };
      if (titleMatch.matches && titleMatch.score < bestMatch.score) {
        bestMatch = { ...titleMatch, source: "title" };
      }
      if (bestKeywordMatch.matches && bestKeywordMatch.score < bestMatch.score) {
        bestMatch = { ...bestKeywordMatch, source: "keyword" };
      }
      if (subtitleMatch.matches && subtitleMatch.score < bestMatch.score) {
        bestMatch = { ...subtitleMatch, source: "subtitle" };
      }

      return {
        ...action,
        matchScore: bestMatch.score,
        matches: bestMatch.matches,
        matchSource: bestMatch.source,
        matchIndices: bestMatch.indices,
      };
    })
    .filter((action) => action.matches)
    .sort((a, b) => {

      if (a.matchScore !== b.matchScore) {
        return a.matchScore - b.matchScore;
      }
      return a.priority - b.priority;
    })
    .slice(0, 10);
};

function resolveCategoryForCommand(action) {
  if (action.section === "settings" || action.section === "notifications") {
    return "Settings";
  }
  if (action.type === SEARCH_TYPES.SETTING || action.type === SEARCH_TYPES.NOTIFICATION) {
    return "Settings";
  }
  return "Actions";
}

function resolveSectionLabel(section) {
  const raw = SECTION_LABELS[section] || section || "actions";
  if (raw.startsWith("search.sections.")) {
    return raw.replace("search.sections.", "").replace(/_/g, " ");
  }
  return raw;
}

export const buildCatalogCommandActions = (currentMode = SEARCH_MODES.USER) =>
  filterByMode(QUICK_ACTIONS, currentMode).map((action) => ({
    id: `catalog-${action.id}`,
    name: action.title,
    keywords: [
      action.title,
      action.subtitle,
      ...(Array.isArray(action.keywords) ? action.keywords : []),
      action.section,
      action.type,
    ].filter(Boolean),
    category: resolveCategoryForCommand(action),
    section: resolveSectionLabel(action.section),
    icon: resolveSearchIcon(action.icon || TYPE_ICONS[action.type]),
    route: String(action.route || "").startsWith("#action:") ? "" : action.route,
    priority: Number.isFinite(action.priority) ? action.priority : 3,
  }));

export const buildQuickActions = (mode = SEARCH_MODES.USER, t = (key) => key) =>
  filterByMode(QUICK_ACTIONS, mode).map((action) => ({
    id: action.id,
    key: `action-${action.id}`,
    type: action.type,
    label: action.titleKey ? t(action.titleKey) : action.title,
    description: action.subtitleKey ? t(action.subtitleKey) : action.subtitle,
    route: action.route,
    icon: resolveSearchIcon(action.icon || TYPE_ICONS[action.type]),
    searchValue: [action.title, action.subtitle, action.route, ...(action.keywords || [])]
      .filter(Boolean)
      .join(" "),
    keywords: action.keywords || [],
    shortcut: null,
  }));

export const filterQuickActions = (actions, query) => {
  if (!query?.trim()) return actions;
  const lower = query.toLowerCase();
  return actions.filter((action) => {
    const base =
      `${action.label || ""} ${action.description || ""} ${action.searchValue || ""}`.toLowerCase();
    if (base.includes(lower)) return true;
    return (action.keywords || []).some((keyword) => String(keyword).toLowerCase().includes(lower));
  });
};

