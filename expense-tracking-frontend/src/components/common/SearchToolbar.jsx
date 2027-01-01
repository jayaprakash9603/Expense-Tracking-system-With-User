import React, { useMemo, useState, useCallback } from "react";
import { IconButton } from "@mui/material";
import FilterListIcon from "@mui/icons-material/FilterList";
import SearchIcon from "@mui/icons-material/Search";
import { useTheme } from "../../hooks/useTheme";
import { AppAutocomplete } from "../ui";

const fuzzyMatch = (text, pattern) => {
  if (!pattern) return { matches: true, score: 0 };
  if (!text) return { matches: false, score: Infinity };

  const textLower = text.toLowerCase();
  const patternLower = pattern.toLowerCase();

  let patternIdx = 0;
  let score = 0;
  let lastMatchIdx = -1;
  let consecutiveBonus = 0;

  for (
    let i = 0;
    i < textLower.length && patternIdx < patternLower.length;
    i++
  ) {
    if (textLower[i] === patternLower[patternIdx]) {

      if (lastMatchIdx === i - 1) {
        consecutiveBonus += 1;
      }

      if (i === 0 || /\s/.test(text[i - 1])) {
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
    return { matches: false, score: Infinity };
  }

  score -= consecutiveBonus * 5;

  return { matches: true, score };
};

const SearchToolbar = ({
  search,
  setSearch,
  onFilterClick,
  filterRef,
  isMobile,
  isTablet,
  placeholder = "Search...",
  autocompleteOptions = [],
}) => {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState(search || "");

  const options = useMemo(() => {
    if (!autocompleteOptions || autocompleteOptions.length === 0) return [];

    if (typeof autocompleteOptions[0] === "string") {
      return autocompleteOptions.map((label) => ({ label, value: label }));
    }

    const uniqueOptionsMap = new Map();

    const addOption = (value) => {
      if (value && typeof value === "string") {
        const trimmed = value.trim();
        const lowerKey = trimmed.toLowerCase();
        if (trimmed && !uniqueOptionsMap.has(lowerKey)) {
          uniqueOptionsMap.set(lowerKey, trimmed);
        }
      }
    };

    autocompleteOptions.forEach((item) => {
      addOption(item.name);
      addOption(item.expenseName);
    });

    return Array.from(uniqueOptionsMap.values())
      .sort((a, b) => a.localeCompare(b))
      .map((label) => ({ label, value: label }));
  }, [autocompleteOptions]);

  const filterOptions = useCallback((options, { inputValue }) => {
    if (!inputValue || !inputValue.trim()) return options;

    const pattern = inputValue.trim();

    const scored = options
      .map((opt) => {
        const label = typeof opt === "string" ? opt : opt?.label || "";
        const result = fuzzyMatch(label, pattern);
        return { opt, ...result };
      })
      .filter((item) => item.matches)
      .sort((a, b) => a.score - b.score);

    return scored.map((item) => item.opt);
  }, []);

  const hasMatchingOptions = useMemo(() => {
    if (!inputValue || !inputValue.trim()) return options.length > 0;
    return filterOptions(options, { inputValue }).length > 0;
  }, [options, inputValue, filterOptions]);

  const handleChange = useCallback(
    (event, newValue) => {
      if (typeof newValue === "string") {
        setSearch(newValue);
        setInputValue(newValue);
      } else if (newValue && newValue.label) {
        setSearch(newValue.label);
        setInputValue(newValue.label);
      } else {
        setSearch("");
        setInputValue("");
      }
      setOpen(false);
    },
    [setSearch],
  );

  const handleInputChange = useCallback(
    (event, newInputValue, reason) => {
      if (reason === "input") {
        setInputValue(newInputValue);

        if (!newInputValue || newInputValue.trim() === "") {
          setSearch("");

          if (options.length > 0) {
            setOpen(true);
          }
        } else {
          const matchingOptions = filterOptions(options, {
            inputValue: newInputValue,
          });

          if (matchingOptions.length > 0) {

            setOpen(true);
          } else {

            setSearch("");
            setOpen(false);
          }
        }
      } else if (reason === "clear") {
        setInputValue("");
        setSearch("");

        if (options.length > 0) {
          setOpen(true);
        }
      }
    },
    [options, filterOptions, setSearch],
  );

  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === "Enter" && !open) {

        setSearch(inputValue);
      }
    },
    [inputValue, open, setSearch],
  );

  const handleOpen = useCallback(() => {
    if (hasMatchingOptions) {
      setOpen(true);
    }
  }, [hasMatchingOptions]);

  const handleClose = useCallback(() => {
    setOpen(false);
  }, []);

  return (
    <div
      style={{
        display: "flex",
        gap: 8,
        padding: isMobile ? 6 : 8,
        alignItems: "center",
        width: "100%",
        maxWidth: isMobile ? "220px" : isTablet ? "280px" : "320px",
      }}
    >
      <AppAutocomplete
        open={open && hasMatchingOptions}
        onOpen={handleOpen}
        onClose={handleClose}
        options={options}
        filterOptions={filterOptions}
        inputValue={inputValue}
        value={null}
        onChange={handleChange}
        onInputChange={handleInputChange}
        onKeyDown={handleKeyDown}
        getOptionLabel={(option) =>
          typeof option === "string" ? option : option?.label || ""
        }
        isOptionEqualToValue={(option, value) => option?.label === value?.label}
        placeholder={placeholder}
        freeSolo
        clearOnBlur={false}
        disableClearable={false}
        size="small"
        noOptionsText={null}
        startAdornment={
          <SearchIcon
            sx={{
              color: "var(--color-secondary-text)",
              fontSize: isMobile ? 16 : 18,
              mr: 0.5,
            }}
          />
        }
        sx={{
          width: "100%",
          maxWidth: "100%",
          "& .MuiInputBase-root": {
            backgroundColor: "var(--color-primary-bg)",
            color: "var(--color-primary-text)",
            borderRadius: "8px",
            fontSize: isMobile ? "0.7rem" : "0.75rem",
            height: isMobile ? "32px" : "36px",
            padding: "0 8px !important",
          },
          "& .MuiOutlinedInput-root": {
            "& fieldset": {
              borderColor: colors.active_text,
              borderWidth: "1px",
            },
            "&:hover fieldset": {
              borderColor: colors.primary_accent,
            },
            "&.Mui-focused fieldset": {
              borderColor: colors.primary_accent,
              borderWidth: "1px",
            },
          },
          "& .MuiAutocomplete-input": {
            padding: "0 !important",
            fontSize: isMobile ? "0.7rem" : "0.75rem",
          },
          "& .MuiAutocomplete-endAdornment": {
            right: "4px",
          },
          "& .MuiAutocomplete-clearIndicator": {
            color: "var(--color-secondary-text)",
            fontSize: "0.9rem",
          },
          "& .MuiAutocomplete-popupIndicator": {
            display: "none",
          },
          "& .MuiAutocomplete-noOptions": {
            display: "none",
          },
        }}
      />
      <IconButton
        sx={{ color: colors.active_text, flexShrink: 0, p: isMobile ? 0.5 : 1 }}
        onClick={onFilterClick}
        ref={filterRef}
      >
        <FilterListIcon fontSize={isMobile ? "small" : "small"} />
      </IconButton>
    </div>
  );
};

export default SearchToolbar;
