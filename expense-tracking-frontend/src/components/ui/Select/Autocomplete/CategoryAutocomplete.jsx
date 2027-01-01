import React, { useMemo } from "react";
import PropTypes from "prop-types";
import { Box } from "@mui/material";
import AppAutocomplete from "../AppAutocomplete";
import useCategories from "../../../../features/categories/hooks/useCategories";
import { useTheme } from "../../../../hooks/useTheme";
import {
  findCategoryById,
  findExactCategoryMatch,
  areCategoriesEqual,
  getCategoryDisplayName,
  filterCategoriesWithDeduplication,
} from "../../../../utils/domain/categoryUtils";
import { getCategoryIcon } from "../../../../utils/ui/iconMapping";
import HighlightedText from "../../../common/HighlightedText";

const CategoryAutocomplete = ({
  value,
  onChange,
  friendId = "",
  placeholder = "Search category",
  error = false,
  helperText = "",
  disabled = false,
  required = false,
  sx = {},
  size = "medium",
  onCategoryChange = null,
  autoFocus = false,
  label = "",
  showLabel = false,
  autofetch = true,
}) => {
  const { colors } = useTheme();

  const {
    uniqueCategories,
    loading: categoriesLoading,
    error: categoriesError,
  } = useCategories(friendId, autofetch);

  const selectedCategory = useMemo(() => {
    return findCategoryById(uniqueCategories, value);
  }, [value, uniqueCategories]);

  const handleChange = (event, newValue) => {
    const categoryId = newValue ? newValue.id : "";
    onChange(categoryId);

    if (onCategoryChange) {
      onCategoryChange(newValue);
    }
  };

  const handleInputChange = (event, inputValue, reason) => {
    if (reason === "input" && inputValue) {
      const exactMatch = findExactCategoryMatch(uniqueCategories, inputValue);
      if (exactMatch && exactMatch.id !== value) {
        onChange(exactMatch.id);
        if (onCategoryChange) {
          onCategoryChange(exactMatch);
        }
      }
    }
  };

  const filterOptions = (options, { inputValue }) => {
    return filterCategoriesWithDeduplication(options, inputValue);
  };

  const renderOption = (props, option, { inputValue }) => {
    const iconKey = option?.icon || option?.name || "";
    const iconColor = option?.color || colors.secondary_accent;

    return (
      <li
        {...props}
        style={{
          fontSize: size === "small" ? "0.875rem" : "0.92rem",
          paddingTop: 4,
          paddingBottom: 12,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
          maxWidth: 300,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
        title={option.name}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 24,
            height: 24,
            flexShrink: 0,
          }}
        >
          {getCategoryIcon(iconKey, {
            sx: { color: iconColor, fontSize: 20 },
          })}
        </Box>
        <HighlightedText
          text={option.name}
          query={inputValue}
          title={option.name}
        />
      </li>
    );
  };

  const noOptionsText = categoriesLoading
    ? "Loading categories..."
    : categoriesError
      ? "Error loading categories"
      : "No categories found";

  return (
    <div style={{ width: "100%", maxWidth: "300px" }}>
      {showLabel && label && (
        <label
          style={{
            color: "var(--color-primary-text)",
            fontSize: "0.875rem",
            fontWeight: "600",
            marginBottom: "4px",
            display: "block",
          }}
        >
          {label}
          {required && <span style={{ color: "#ff4d4f" }}> *</span>}
        </label>
      )}
      <AppAutocomplete
        options={uniqueCategories}
        value={selectedCategory}
        onChange={handleChange}
        onInputChange={handleInputChange}
        getOptionLabel={getCategoryDisplayName}
        isOptionEqualToValue={areCategoriesEqual}
        filterOptions={filterOptions}
        renderOption={renderOption}
        placeholder={placeholder}
        error={error}
        helperText={helperText}
        disabled={disabled}
        loading={categoriesLoading}
        noOptionsText={noOptionsText}
        size={size}
        autoFocus={autoFocus}
        sx={sx}
        startAdornment={
          selectedCategory ? (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mr: 0.5,
                ml: -0.5,
              }}
            >
              {getCategoryIcon(
                selectedCategory.icon || selectedCategory.name || "",
                {
                  sx: {
                    color: selectedCategory.color || colors.secondary_accent,
                    fontSize: 20,
                  },
                },
              )}
            </Box>
          ) : null
        }
      />
      {categoriesError && !helperText && (
        <div
          style={{
            color: "var(--color-primary-text)",
            fontSize: "0.75rem",
            marginTop: "4px",
          }}
        >
          Error: {categoriesError}
        </div>
      )}
    </div>
  );
};

CategoryAutocomplete.propTypes = {
  value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  onChange: PropTypes.func.isRequired,
  friendId: PropTypes.string,
  placeholder: PropTypes.string,
  error: PropTypes.bool,
  helperText: PropTypes.string,
  disabled: PropTypes.bool,
  required: PropTypes.bool,
  sx: PropTypes.object,
  size: PropTypes.oneOf(["small", "medium"]),
  onCategoryChange: PropTypes.func,
  autoFocus: PropTypes.bool,
  label: PropTypes.string,
  showLabel: PropTypes.bool,
  autofetch: PropTypes.bool,
};

export default CategoryAutocomplete;
