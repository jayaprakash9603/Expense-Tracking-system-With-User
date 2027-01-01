export const formatDate = (dateString, format = "DD/MM/YYYY") => {
  if (!dateString) return "";

  const date = new Date(dateString);

  if (isNaN(date.getTime())) {
    console.warn(`Invalid date provided: ${dateString}`);
    return "";
  }

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  const shortYear = String(year).slice(-2);

  const tokens = {
    YYYY: year,
    YY: shortYear,
    MM: month,
    M: String(date.getMonth() + 1),
    DD: day,
    D: String(date.getDate()),
  };

  let formattedDate = format;

  const sortedTokens = Object.keys(tokens).sort((a, b) => b.length - a.length);

  sortedTokens.forEach((token) => {
    formattedDate = formattedDate.replace(
      new RegExp(token, "g"),
      tokens[token]
    );
  });

  return formattedDate;
};

export const formatDateTime = (
  dateString,
  dateFormat = "DD/MM/YYYY",
  timeFormat = "12h"
) => {
  if (!dateString) return "";

  const date = new Date(dateString);

  if (isNaN(date.getTime())) {
    console.warn(`Invalid date provided: ${dateString}`);
    return "";
  }

  const formattedDate = formatDate(dateString, dateFormat);
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");

  let timeString;
  if (timeFormat === "12h") {
    const period = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;
    timeString = `${displayHours}:${minutes} ${period}`;
  } else {
    timeString = `${String(hours).padStart(2, "0")}:${minutes}`;
  }

  return `${formattedDate} ${timeString}`;
};

export const parseDate = (dateString, format = "DD/MM/YYYY") => {
  if (!dateString) return null;

  try {

    const formatPattern = format
      .replace(/YYYY/g, "(\\d{4})")
      .replace(/YY/g, "(\\d{2})")
      .replace(/MM/g, "(\\d{2})")
      .replace(/DD/g, "(\\d{2})")
      .replace(/M/g, "(\\d{1,2})")
      .replace(/D/g, "(\\d{1,2})");

    const regex = new RegExp(`^${formatPattern}$`);
    const match = dateString.match(regex);

    if (!match) return null;

    const formatParts = format.match(/YYYY|YY|MM|M|DD|D/g);
    const values = match.slice(1);

    let year, month, day;

    formatParts.forEach((part, index) => {
      const value = parseInt(values[index], 10);
      if (part === "YYYY") year = value;
      else if (part === "YY") year = 2000 + value;
      else if (part === "MM" || part === "M") month = value - 1;
      else if (part === "DD" || part === "D") day = value;
    });

    const date = new Date(year, month, day);
    return isNaN(date.getTime()) ? null : date;
  } catch (error) {
    console.warn(`Failed to parse date: ${dateString}`, error);
    return null;
  }
};

export const getMonthName = (monthIndex, locale = "en", format = "long") => {
  const date = new Date(2000, monthIndex, 1);
  return new Intl.DateTimeFormat(locale, { month: format }).format(date);
};

export const getDayName = (dayIndex, locale = "en", format = "long") => {
  const date = new Date(2000, 0, 2 + dayIndex);
  return new Intl.DateTimeFormat(locale, { weekday: format }).format(date);
};

export const formatRelativeDate = (dateString, format = "DD/MM/YYYY") => {
  if (!dateString) return "";

  const date = new Date(dateString);
  const today = new Date();

  today.setHours(0, 0, 0, 0);
  const compareDate = new Date(date);
  compareDate.setHours(0, 0, 0, 0);

  const diffTime = today.getTime() - compareDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays === -1) return "Tomorrow";
  if (diffDays > 0 && diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 0 && diffDays > -7) return `In ${Math.abs(diffDays)} days`;

  return formatDate(dateString, format);
};

export const isValidDateFormat = (dateString, format = "DD/MM/YYYY") => {
  const parsed = parseDate(dateString, format);
  return parsed !== null && !isNaN(parsed.getTime());
};

export const getDateSeparator = (format = "DD/MM/YYYY") => {
  const match = format.match(/[^A-Za-z0-9]/);
  return match ? match[0] : "/";
};

export const getFormatExample = (format = "DD/MM/YYYY") => {
  return formatDate("2024-12-31", format);
};

export default {
  formatDate,
  formatDateTime,
  parseDate,
  getMonthName,
  getDayName,
  formatRelativeDate,
  isValidDateFormat,
  getDateSeparator,
  getFormatExample,
};
