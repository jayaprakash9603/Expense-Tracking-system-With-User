// Button colours mirror the web upload buttons (Upload.jsx / Fileupload).
export const UPLOAD_BUTTON_CLASSES = {
  expenses: "bg-blue-600 text-white hover:bg-blue-700",
  categories: "bg-emerald-600 text-white hover:bg-emerald-700",
  payments: "bg-indigo-600 text-white hover:bg-indigo-700",
  budgets: "bg-fuchsia-600 text-white hover:bg-fuchsia-700",
};

// Where a successful save lands: the personal list, or the friend-scoped list when uploading for a friend.
const LIST_ROUTES = {
  expenses: { personal: "/expenses", friend: "/cashflow" },
  categories: { personal: "/categories", friend: "/category-flow" },
  bills: { personal: "/bills", friend: "/bill" },
  payments: { personal: "/payment-method", friend: "/payment-method" },
  budgets: { personal: "/budgets", friend: "/budget" },
};

export function getUploadListPath(kind, friendId = "") {
  const routes = LIST_ROUTES[kind] ?? LIST_ROUTES.expenses;
  return friendId ? `${routes.friend}/${friendId}` : routes.personal;
}

export const PREVIEW_PAGE_SIZE_OPTIONS = [10, 15, 20];
export const BILL_PAGE_SIZE = 5;

// Matches the web polling cadence: expenses 750ms, bills 2000ms.
export const EXPENSE_POLL_INTERVAL_MS = 750;
export const BILL_POLL_INTERVAL_MS = 2000;

export const EXPENSE_TYPE_VALUES = ["gain", "loss"];

export const BILL_SORT_OPTIONS = [
  { value: "name-asc", field: "name", order: "asc", labelKey: "upload.preview.sort.nameAsc" },
  { value: "name-desc", field: "name", order: "desc", labelKey: "upload.preview.sort.nameDesc" },
  { value: "amount-desc", field: "amount", order: "desc", labelKey: "upload.preview.sort.amountDesc" },
  { value: "amount-asc", field: "amount", order: "asc", labelKey: "upload.preview.sort.amountAsc" },
  { value: "date-desc", field: "date", order: "desc", labelKey: "upload.preview.sort.dateDesc" },
  { value: "date-asc", field: "date", order: "asc", labelKey: "upload.preview.sort.dateAsc" },
];
