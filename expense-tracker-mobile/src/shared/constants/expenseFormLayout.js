const ROOT_FONT_PX = 16;

export function pxToRem(px) {
  return `${px / ROOT_FONT_PX}rem`;
}

export const EXPENSE_FORM_LAYOUT = {
  shellMaxWidth: "77.5rem",
  commentsMaxWidth: "47.5rem",
  fieldColumnMaxWidth: "18.75rem",
  labelWidth: "9.375rem",
  autoFillBadgeLeft: "18.75rem",
  autoFillBadgeTop: "-1.25rem",
  controlHeightRem: "3rem",
  amountFieldMaxWidth: "18.75rem",
  quickActionLabelMaxWidth: "5.75rem",
  microText: "0.625rem",
};

export const EXPENSE_FORM_FIELD_CONTENT_CLASS = "w-full flex-1 max-w-full xl:max-w-[min(100%,18.75rem)]";

export const EXPENSE_FORM_WIDE_CONTENT_CLASS = "w-full max-w-full lg:max-w-[min(100%,47.5rem)]";

export const EXPENSE_FORM_LABEL_LG_WIDTH_CLASS = "lg:w-[9.375rem]";

export const EXPENSE_FORM_AUTOFILL_COMMENT_POSITION_CLASS =
  "top-[-1.25rem] right-0 translate-x-0 lg:right-auto lg:left-[18.75rem]";
