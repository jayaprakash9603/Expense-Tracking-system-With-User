import React, { useMemo, memo } from "react";
import { Box, Typography } from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { TYPE_ICONS, SEARCH_TYPES } from "./quickActions.config";
import { getFunctionalIcon } from "../../../utils/ui/iconMapping";

const HighlightedText = memo(({ text, query, isDark, highlightColor }) => {
  if (!query || !text) {
    return <span>{text}</span>;
  }

  const queryLower = query.toLowerCase().trim();
  const textStr = String(text);
  const textLower = textStr.toLowerCase();

  if (textLower.includes(queryLower)) {
    const parts = [];
    let lastIndex = 0;
    let searchIndex = 0;

    while ((searchIndex = textLower.indexOf(queryLower, lastIndex)) !== -1) {

      if (searchIndex > lastIndex) {
        parts.push(
          <span key={`text-${lastIndex}`}>
            {textStr.slice(lastIndex, searchIndex)}
          </span>,
        );
      }

      parts.push(
        <span
          key={`match-${searchIndex}`}
          style={{
            color: highlightColor,
            fontWeight: 600,
          }}
        >
          {textStr.slice(searchIndex, searchIndex + queryLower.length)}
        </span>,
      );
      lastIndex = searchIndex + queryLower.length;
    }

    if (lastIndex < textStr.length) {
      parts.push(<span key={`text-end`}>{textStr.slice(lastIndex)}</span>);
    }

    return <span>{parts}</span>;
  }

  const matchIndices = [];
  let queryIdx = 0;

  for (let i = 0; i < textLower.length && queryIdx < queryLower.length; i++) {
    if (textLower[i] === queryLower[queryIdx]) {
      matchIndices.push(i);
      queryIdx++;
    }
  }

  if (queryIdx < queryLower.length) {
    return <span>{textStr}</span>;
  }

  const matchSet = new Set(matchIndices);
  const parts = [];
  let i = 0;

  while (i < textStr.length) {
    if (!matchSet.has(i)) {

      const start = i;
      while (i < textStr.length && !matchSet.has(i)) i++;
      parts.push(<span key={`t-${start}`}>{textStr.slice(start, i)}</span>);
    } else {

      const start = i;
      while (i < textStr.length && matchSet.has(i)) i++;
      parts.push(
        <span
          key={`m-${start}`}
          style={{
            color: highlightColor,
            fontWeight: 600,
          }}
        >
          {textStr.slice(start, i)}
        </span>,
      );
    }
  }

  return <span>{parts}</span>;
});

HighlightedText.displayName = "HighlightedText";

const getResultIconKey = (result) => {
  if (result?.icon) return result.icon;
  return TYPE_ICONS[result?.type] || "bill";
};

const SearchResultItem = memo(
  ({
    result,
    isSelected,
    onClick,
    onMouseEnter,
    isDark,
    colors,
    query,
    dataIndex,
    formattedAmount,
    formattedDate,
    isGain,
  }) => {
    const iconKey = useMemo(() => getResultIconKey(result), [result]);
    const iconColor = useMemo(() => {
      const typeAccent = {
        [SEARCH_TYPES.EXPENSE]: isDark ? "#f87171" : "#dc2626",
        [SEARCH_TYPES.BUDGET]: isDark ? "#60a5fa" : "#2563eb",
        [SEARCH_TYPES.CATEGORY]: isDark ? "#c084fc" : "#9333ea",
        [SEARCH_TYPES.BILL]: isDark ? "#fb923c" : "#ea580c",
        [SEARCH_TYPES.PAYMENT_METHOD]: isDark ? "#4ade80" : "#16a34a",
        [SEARCH_TYPES.FRIEND]: isDark ? "#f472b6" : "#db2777",
        [SEARCH_TYPES.ACTION]: isDark ? "#2dd4bf" : "#0d9488",
        [SEARCH_TYPES.REPORT]: isDark ? "#818cf8" : "#4f46e5",
        [SEARCH_TYPES.SETTING]: isDark ? "#9ca3af" : "#4b5563",
        [SEARCH_TYPES.NOTIFICATION]: isDark ? "#fbbf24" : "#d97706",
        [SEARCH_TYPES.USER]: isDark ? "#a3a3a3" : "#525252",
        [SEARCH_TYPES.HELP]: isDark ? "#5eead4" : "#0d9488",
      };
      return (
        result?.color ||
        typeAccent[result?.type] ||
        colors?.primary_accent ||
        (isDark ? "#5eead4" : "#0d9488")
      );
    }, [result?.type, result?.color, isDark, colors?.primary_accent]);

    const showAmountDate =
      result?.type === SEARCH_TYPES.EXPENSE ||
      result?.type === SEARCH_TYPES.BILL;

    const amountColor = useMemo(() => {
      if (result?.type !== SEARCH_TYPES.EXPENSE) {
        return colors?.primary_text || (isDark ? "#fff" : "#1a1a1a");
      }

      return isGain
        ? colors?.success || (isDark ? "#4ade80" : "#16a34a")
        : colors?.error || (isDark ? "#f87171" : "#dc2626");
    }, [result?.type, isGain, isDark, colors]);

    return (
      <Box
        data-index={dataIndex}
        onClick={onClick}
        onMouseEnter={onMouseEnter}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          padding: "10px 12px",
          borderRadius: "8px",
          cursor: "pointer",
          backgroundColor: isSelected
            ? colors?.active_bg || (isDark ? "rgba(20, 184, 166, 0.15)" : "rgba(20, 184, 166, 0.1)")
            : "transparent",
          border: isSelected
            ? `1px solid ${colors?.primary_accent || (isDark ? "rgba(20, 184, 166, 0.3)" : "rgba(20, 184, 166, 0.2)")}33`
            : "1px solid transparent",
          transition: "all 0.15s ease",
          "&:hover": {
            backgroundColor: isSelected
              ? colors?.active_bg || (isDark ? "rgba(20, 184, 166, 0.15)" : "rgba(20, 184, 166, 0.1)")
              : colors?.hover_bg || (isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.04)"),
          },
        }}
      >

        <Box
          sx={{
            width: "24px",
            height: "24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          {getFunctionalIcon(iconKey, {
            sx: { fontSize: 20, color: iconColor },
          })}
        </Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 500,
              color: colors?.primary_text || (isDark ? "#fff" : "#1a1a1a"),
              lineHeight: 1.3,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            <HighlightedText
              text={result.title}
              query={query}
              isDark={isDark}
              highlightColor={colors?.primary_accent || (isDark ? "#5eead4" : "#0d9488")}
            />
          </Typography>
          {result.subtitle && (
            <Typography
              sx={{
                fontSize: "12px",
                color: colors?.placeholder_text || (isDark ? "rgba(255, 255, 255, 0.6)" : "#666"),
                lineHeight: 1.3,
                marginTop: "2px",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              <HighlightedText
                text={result.subtitle}
                query={query}
                isDark={isDark}
                highlightColor={colors?.primary_accent || (isDark ? "#5eead4" : "#0d9488")}
              />
            </Typography>
          )}
        </Box>

        {showAmountDate && (formattedAmount || formattedDate) && (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              flexShrink: 0,
              minWidth: "80px",
            }}
          >
            {formattedAmount && (
              <Typography
                sx={{
                  fontSize: "13px",
                  fontWeight: 600,
                  color: amountColor,
                  lineHeight: 1.3,
                }}
              >
                {formattedAmount}
              </Typography>
            )}
            {formattedDate && (
              <Typography
                sx={{
                  fontSize: "11px",
                  color: colors?.icon_muted || (isDark ? "rgba(255, 255, 255, 0.5)" : "#888"),
                  lineHeight: 1.3,
                }}
              >
                {formattedDate}
              </Typography>
            )}
          </Box>
        )}

        {result.type !== SEARCH_TYPES.ACTION && (
          <Box
            sx={{
              padding: "2px 8px",
              borderRadius: "4px",
              backgroundColor: colors?.active_bg || (isDark
                ? "rgba(0, 218, 198, 0.15)"
                : "rgba(0, 0, 0, 0.05)"),
              flexShrink: 0,
            }}
          >
            <Typography
              sx={{
                fontSize: "10px",
                fontWeight: 500,
                textTransform: "uppercase",
                letterSpacing: "0.3px",
                color: colors?.primary_accent || (isDark ? "#00dac6" : "#0d9488"),
              }}
            >
              {result.type?.toLowerCase().replace("_", " ")}
            </Typography>
          </Box>
        )}

        {isSelected && (
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              color: colors?.primary_accent || (isDark ? "#14b8a6" : "#0d9488"),
              flexShrink: 0,
            }}
          >
            <ArrowForwardIcon sx={{ fontSize: 18 }} />
          </Box>
        )}
      </Box>
    );
  },
);

SearchResultItem.displayName = "SearchResultItem";

export default SearchResultItem;
