export const SEARCH_TYPES = {
  EXPENSE: "EXPENSE",
  BUDGET: "BUDGET",
  CATEGORY: "CATEGORY",
  BILL: "BILL",
  PAYMENT_METHOD: "PAYMENT_METHOD",
  FRIEND: "FRIEND",
  USER: "USER",
  ACTION: "ACTION",
  REPORT: "REPORT",
  SETTING: "SETTING",
  NOTIFICATION: "NOTIFICATION",
  HELP: "HELP",
};

export const SEARCH_MODES = {
  USER: "USER",
  ADMIN: "ADMIN",
  BOTH: "BOTH",
};

export const TYPE_ICONS = {
  [SEARCH_TYPES.EXPENSE]: "💰",
  [SEARCH_TYPES.BUDGET]: "📊",
  [SEARCH_TYPES.CATEGORY]: "🏷️",
  [SEARCH_TYPES.BILL]: "📄",
  [SEARCH_TYPES.PAYMENT_METHOD]: "💳",
  [SEARCH_TYPES.FRIEND]: "👥",
  [SEARCH_TYPES.USER]: "👤",
  [SEARCH_TYPES.ACTION]: "⚡",
  [SEARCH_TYPES.REPORT]: "📈",
  [SEARCH_TYPES.SETTING]: "⚙️",
  [SEARCH_TYPES.NOTIFICATION]: "🔔",
  [SEARCH_TYPES.HELP]: "❓",
};

export const SECTION_ORDER = [
  "admin",
  "users",
  "actions",
  "expenses",
  "budgets",
  "categories",
  "bills",
  "payment_methods",
  "friends",
  "reports",
  "settings",
  "notifications",
  "help",
];

export const SECTION_LABELS = {
  admin: "search.sections.admin",
  users: "search.sections.users",
  actions: "search.sections.quickActions",
  expenses: "search.sections.expenses",
  budgets: "search.sections.budgets",
  categories: "search.sections.categories",
  bills: "search.sections.bills",
  payment_methods: "search.sections.paymentMethods",
  friends: "search.sections.friends",
  reports: "search.sections.reports",
  settings: "search.sections.settings",
  notifications: "search.sections.notifications",
  help: "Help & FAQ",
};
