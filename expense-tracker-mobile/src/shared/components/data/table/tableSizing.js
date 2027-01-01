export const DEFAULT_SCROLL_BODY_MAX_ROWS = 5;
export const DEFAULT_SCROLL_BODY_ROW_HEIGHT_PX = 42;
export const DEFAULT_SCROLL_TABLE_HEADER_HEIGHT_PX = 41;
export const LAST_PAGE_PADDED_ROW_TOTAL = 5;

const SCROLL_VIEWPORT_SLACK_PX = 10;
const TABLE_BODY_ROW_SEPARATOR_PX = 1;

export function computeSizedBodyViewportHeightPx(
  scrollBodyMaxRows,
  scrollBodyRowHeightPx,
  scrollBodyHeightExtraPx,
) {
  return (
    scrollBodyMaxRows * scrollBodyRowHeightPx +
    scrollBodyHeightExtraPx +
    SCROLL_VIEWPORT_SLACK_PX +
    Math.max(0, scrollBodyMaxRows - 1) * TABLE_BODY_ROW_SEPARATOR_PX
  );
}
