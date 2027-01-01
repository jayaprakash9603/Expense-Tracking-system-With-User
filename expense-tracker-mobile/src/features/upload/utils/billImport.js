import { BILL_SORT_OPTIONS } from "@/features/upload/config/uploadModes";

function compareValues(a, b) {
  if (a === b) return 0;
  return a > b ? 1 : -1;
}

function readSortValue(bill, field) {
  if (field === "amount") return Number(bill.amount) || 0;
  if (field === "date") return String(bill.date ?? "");
  return String(bill.name ?? "").toLowerCase();
}

export function getBillCategories(bills = []) {
  const names = bills.map((bill) => bill.category).filter(Boolean);
  return [...new Set(names)].sort((a, b) => a.localeCompare(b));
}

export function filterAndSortBills(bills = [], { search = "", category = "", sortKey }) {
  const needle = search.trim().toLowerCase();
  const option = BILL_SORT_OPTIONS.find((item) => item.value === sortKey) ?? BILL_SORT_OPTIONS[0];

  return bills
    .filter((bill) => {
      const matchesSearch =
        !needle ||
        [bill.name, bill.description].some((value) =>
          String(value ?? "").toLowerCase().includes(needle),
        );
      const matchesCategory = !category || bill.category === category;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      const result = compareValues(readSortValue(a, option.field), readSortValue(b, option.field));
      return option.order === "asc" ? result : -result;
    });
}

export function sumBillAmounts(bills = []) {
  return bills.reduce((total, bill) => total + (Number(bill.amount) || 0), 0);
}
