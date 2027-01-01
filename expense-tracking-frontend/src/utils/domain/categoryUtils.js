import {
  getFuzzyMatchIndices,
  scoreFuzzyMatch,
  compareFuzzyScores,
} from "../data/fuzzyMatchUtils";

export const deduplicateCategories = (categories) => {
  const list = Array.isArray(categories) ? categories : [];
  const byName = new Map();

  for (const category of list) {
    const nameKey = category?.name?.toLowerCase().trim();
    if (!nameKey) continue;
    if (!byName.has(nameKey)) {
      byName.set(nameKey, category);
    }
  }

  return Array.from(byName.values());
};

export const filterCategoriesWithDeduplication = (options, inputValue) => {
  if (!inputValue) return options;

  const list = Array.isArray(options) ? options : [];
  const seen = new Set();
  const ranked = [];

  list.forEach((option, idx) => {
    const name = String(option?.name || "");
    const key = name.toLowerCase().trim();
    if (!key || seen.has(key)) return;

    const indices = getFuzzyMatchIndices(name, inputValue);
    if (!indices) return;

    seen.add(key);
    ranked.push({
      option,
      idx,
      score: scoreFuzzyMatch(indices, name.length),
    });
  });

  ranked.sort((a, b) => compareFuzzyScores(a.score, b.score, a.idx, b.idx));
  return ranked.map((r) => r.option);
};

export const findExactCategoryMatch = (categories, name) => {
  if (!name || !Array.isArray(categories)) return null;

  return (
    categories.find(
      (category) =>
        category.name?.toLowerCase().trim() === name.toLowerCase().trim()
    ) || null
  );
};

export const findCategoryById = (categories, id) => {
  if (!id || !Array.isArray(categories)) return null;

  return categories.find((category) => category.id === id) || null;
};

export const areCategoriesEqual = (option, value) => {
  if (!option || !value) return false;

  if (option.id != null && value.id != null) {
    return option.id === value.id;
  }

  return option.name === value.name;
};

export const getCategoryDisplayName = (category) => {
  return category?.name || "";
};

export const isValidCategory = (category) => {
  return (
    category &&
    typeof category === "object" &&
    category.name &&
    typeof category.name === "string" &&
    category.name.trim() !== ""
  );
};
