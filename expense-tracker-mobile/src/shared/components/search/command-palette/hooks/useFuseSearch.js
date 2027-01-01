import { useMemo } from "react";
import Fuse from "fuse.js";
import {
  buildFlattenedGroups,
  calculateSmartScore,
  groupAndLimit,
} from "../utils/ranking";

const FUSE_OPTIONS = {
  includeScore: true,
  shouldSort: false,
  threshold: 0.35,
  ignoreLocation: true,
  minMatchCharLength: 2,
  keys: [
    { name: "name", weight: 0.5 },
    { name: "subtitle", weight: 0.4 },
    { name: "keywords", weight: 0.35 },
    { name: "section", weight: 0.1 },
    { name: "category", weight: 0.05 },
  ],
};

const SUBSTRING_MATCH_SCORE = 0.1;

function matchesSubstring(action, lowerQuery) {
  if (action.name?.toLowerCase().includes(lowerQuery)) return true;
  if (action.subtitle?.toLowerCase().includes(lowerQuery)) return true;
  return action.keywords?.some((keyword) => keyword?.toLowerCase().includes(lowerQuery)) ?? false;
}

function collectExtraMatches(actions, fuseMatchedIds, query) {
  const lowerQuery = query.toLowerCase();
  return actions
    .filter((action) => {
      if (fuseMatchedIds.has(action.id)) return false;
      if (action.isRemote) return true;
      return matchesSubstring(action, lowerQuery);
    })
    .map((item) => ({ item, score: SUBSTRING_MATCH_SCORE }));
}

function rankMatches(matches, { recentIds, frequencyMap, currentRoute, query }) {
  return matches
    .map((result) => ({
      ...result.item,
      _score: calculateSmartScore({
        action: result.item,
        fuseScore: result.score,
        recentIds,
        frequencyMap,
        currentRoute,
        query,
      }),
    }))
    .sort((a, b) => b._score - a._score);
}

function searchActions(fuse, actions, query, rankingContext) {
  const fuseMatches = fuse.search(query);
  const fuseMatchedIds = new Set(fuseMatches.map((result) => result.item.id));
  const extraMatches = collectExtraMatches(actions, fuseMatchedIds, query);
  const ranked = rankMatches([...fuseMatches, ...extraMatches], { ...rankingContext, query });
  const grouped = groupAndLimit(ranked, Number.POSITIVE_INFINITY);
  return { groupedResults: grouped, flatResults: buildFlattenedGroups(grouped) };
}

const EMPTY_RESULTS = Object.freeze({ groupedResults: {}, flatResults: [] });

export function useFuseSearch({ actions, query, currentRoute, recentIds, frequencyMap }) {
  const fuse = useMemo(() => new Fuse(actions, FUSE_OPTIONS), [actions]);

  const { groupedResults, flatResults } = useMemo(() => {
    if (!query.trim()) return EMPTY_RESULTS;
    return searchActions(fuse, actions, query, { currentRoute, recentIds, frequencyMap });
  }, [query, fuse, actions, currentRoute, recentIds, frequencyMap]);

  return { groupedResults, flatResults, loading: false };
}

export default useFuseSearch;
