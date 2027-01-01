import {
  Accessibility,
  ArrowRight,
  Ban,
  Banknote,
  Bell,
  BellOff,
  BookOpen,
  Brain,
  CalendarDays,
  ChartColumn,
  CircleCheck,
  CircleDollarSign,
  CircleHelp,
  CircleAlert,
  Clock,
  CloudUpload,
  CreditCard,
  Eraser,
  Eye,
  EyeOff,
  FileText,
  FolderOpen,
  Globe,
  House,
  KeyRound,
  Keyboard,
  Lightbulb,
  Link2,
  List,
  Lock,
  Mail,
  MessageCircle,
  Moon,
  Pencil,
  Receipt,
  RefreshCw,
  Repeat,
  Save,
  Send,
  Settings,
  Shield,
  Smartphone,
  Sparkles,
  Square,
  Tag,
  Target,
  Timer,
  Trash2,
  TriangleAlert,
  TrendingUp,
  Trophy,
  Type,
  Upload,
  User,
  Users,
  Volume2,
  Zap,
} from "lucide-react";

/**
 * Theme-aware Lucide icons for the command palette.
 *
 * The palette previously rendered raw emoji, which ignore the app's theme
 * colors. Each value here is a Lucide component that is rendered with the
 * `icon-*` classes, so it follows light/dark mode like the rest of the UI.
 *
 * Keys are the legacy emoji identifiers, so existing action data keeps working
 * without rewriting every entry. Unknown keys fall back to ArrowRight.
 */
export const SEARCH_ICON_MAP = {
  "➕": Sparkles,
  "🚶": ArrowRight,
  "📋": List,
  "📊": ChartColumn,
  "📈": TrendingUp,
  "💵": Banknote,
  "📄": FileText,
  "📑": FileText,
  "📅": CalendarDays,
  "🏷️": Tag,
  "🗂️": FolderOpen,
  "💳": CreditCard,
  "💰": CircleDollarSign,
  "🏠": House,
  "💡": Lightbulb,
  "📧": Mail,
  "📜": FileText,
  "👥": Users,
  "📢": Bell,
  "📩": Mail,
  "👨‍👩‍👧‍👦": Users,
  "🔗": Link2,
  "📤": Upload,
  "📝": Pencil,
  "👤": User,
  "⚙️": Settings,
  "🌙": Moon,
  "🔤": Type,
  "📐": Target,
  "✨": Sparkles,
  "🔲": Square,
  "🌐": Globe,
  "🛡️": Shield,
  "👁️": Eye,
  "🙈": EyeOff,
  "🔐": Lock,
  "📱": Smartphone,
  "🚫": Ban,
  "⏱️": Timer,
  "🔑": KeyRound,
  "💾": Save,
  "☁️": CloudUpload,
  "🔄": RefreshCw,
  "🔁": Repeat,
  "🧹": Eraser,
  "🧠": Brain,
  "⏰": Clock,
  "♿": Accessibility,
  "🔊": Volume2,
  "⌨️": Keyboard,
  "⏸️": Ban,
  "✏️": Pencil,
  "🗑️": Trash2,
  "❓": CircleHelp,
  "📖": BookOpen,
  "💬": MessageCircle,
  "🔒": Lock,
  "🔔": Bell,
  "🔕": BellOff,
  "⚠️": TriangleAlert,
  "🚨": CircleAlert,
  "⚡": Zap,
  "✅": CircleCheck,
  "🤝": Users,
  "🎉": Trophy,
  "🧾": Receipt,
  "💸": Send,
  "🙍": User,
  "➡️": ArrowRight,
};

/** Type-level fallback icons (mirrors the legacy TYPE_ICONS map). */
export const SEARCH_TYPE_ICON_MAP = {
  EXPENSE: Send,
  BUDGET: ChartColumn,
  CATEGORY: Tag,
  BILL: Receipt,
  PAYMENT_METHOD: CreditCard,
  FRIEND: Users,
  USER: User,
  ACTION: Zap,
  REPORT: TrendingUp,
  SETTING: Settings,
  NOTIFICATION: Bell,
  HELP: CircleHelp,
};

/**
 * Resolve a palette icon value to a Lucide component.
 * Accepts a component (returned as-is), a legacy emoji key, or nothing.
 */
export function resolveSearchIcon(value) {
  if (typeof value === "function" || (value && typeof value === "object")) {
    return value;
  }
  if (typeof value === "string" && SEARCH_ICON_MAP[value]) {
    return SEARCH_ICON_MAP[value];
  }
  return ArrowRight;
}

/** Type-level fallback icon component. */
export function resolveSearchTypeIcon(type) {
  return SEARCH_TYPE_ICON_MAP[type] || Zap;
}
