export const normalizeName = (name) => {
  if (!name || typeof name !== "string") return "";
  return name.toLowerCase().trim().replace(/\s+/g, " ");
};

export const formatNameForDisplay = (name) => {
  if (!name || typeof name !== "string") return "";
  return name
    .trim()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

export const isValidName = (name, minLength = 1, maxLength = 255) => {
  if (!name || typeof name !== "string") return false;
  const trimmed = name.trim();
  return trimmed.length >= minLength && trimmed.length <= maxLength;
};

export const filterNamesByQuery = (names, query) => {
  if (!Array.isArray(names)) return [];
  if (!query || typeof query !== "string") return names;

  const normalizedQuery = normalizeName(query);
  return names.filter((name) => {
    const normalizedName = normalizeName(name);
    return normalizedName.includes(normalizedQuery);
  });
};

export const sortNames = (names, order = "asc") => {
  if (!Array.isArray(names)) return [];

  const sorted = [...names].sort((a, b) => {
    const nameA = normalizeName(a);
    const nameB = normalizeName(b);
    return nameA.localeCompare(nameB);
  });

  return order === "desc" ? sorted.reverse() : sorted;
};

export const deduplicateNames = (names) => {
  if (!Array.isArray(names)) return [];

  const seen = new Map();
  const unique = [];

  for (const name of names) {
    if (!name || typeof name !== "string") continue;

    const normalized = normalizeName(name);
    if (!seen.has(normalized)) {
      seen.set(normalized, true);
      unique.push(name.trim());
    }
  }

  return unique;
};

export const processNameData = (data) => {
  if (!data) return [];

  let rawNames = [];

  if (Array.isArray(data)) {
    rawNames = data;
  } else if (data.data && Array.isArray(data.data)) {
    rawNames = data.data;
  } else if (data.names && Array.isArray(data.names)) {
    rawNames = data.names;
  } else {
    return [];
  }

  const extractedNames = rawNames
    .map((item) => {
      if (typeof item === "string") {
        return item;
      } else if (item && typeof item === "object") {
        return item.name || item.expenseName || item.billName || "";
      }
      return "";
    })
    .filter((name) => name && name.trim() !== "");

  return deduplicateNames(extractedNames);
};

export const findExactNameMatch = (names, query) => {
  if (!Array.isArray(names) || !query) return null;

  const normalizedQuery = normalizeName(query);
  return names.find((name) => normalizeName(name) === normalizedQuery) || null;
};

export const getTopNames = (names, limit = 50) => {
  if (!Array.isArray(names)) return [];
  return names.slice(0, limit);
};

export const areNamesEqual = (name1, name2) => {
  return normalizeName(name1) === normalizeName(name2);
};

export const getSuggestions = (names, inputValue, maxSuggestions = 50) => {
  if (!Array.isArray(names)) return [];

  if (!inputValue || inputValue.trim() === "") {
    return getTopNames(names, maxSuggestions);
  }

  const filtered = filterNamesByQuery(names, inputValue);
  return getTopNames(filtered, maxSuggestions);
};

export const sanitizeName = (name, maxLength = 255) => {
  if (!name || typeof name !== "string") return "";

  let sanitized = name.trim();
  if (sanitized.length > maxLength) {
    sanitized = sanitized.substring(0, maxLength);
  }

  return sanitized;
};

export const getNameDisplayLabel = (option) => {
  if (!option) return "";
  if (typeof option === "string") return option;
  if (typeof option === "object") {
    return (
      option.name || option.label || option.expenseName || option.billName || ""
    );
  }
  return String(option);
};
