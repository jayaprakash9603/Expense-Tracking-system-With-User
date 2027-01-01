import React from "react";

export const highlightText = (text, inputValue, styles = {}) => {
  if (!inputValue || !text) return text;

  const defaultStyles = {
    color: "#00dac6",
    fontWeight: "600",
    ...styles,
  };

  try {
    const parts = text.split(new RegExp(`(${inputValue})`, "gi"));

    return (
      <span>
        {parts.map((part, index) =>
          part.toLowerCase() === inputValue.toLowerCase() ? (
            <span key={index} style={defaultStyles}>
              {part}
            </span>
          ) : (
            <span key={index}>{part}</span>
          )
        )}
      </span>
    );
  } catch (error) {
    console.error("Error highlighting text:", error);
    return text;
  }
};

export const escapeRegExp = (string) => {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

export const highlightTextSafe = (text, inputValue, styles = {}) => {
  if (!inputValue || !text) return text;

  const escapedInput = escapeRegExp(inputValue);
  return highlightText(text, escapedInput, styles);
};
