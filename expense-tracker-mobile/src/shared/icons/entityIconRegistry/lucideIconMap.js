import {
  Baby,
  Banknote,
  Book,
  Briefcase,
  Building2,
  Bus,
  Car,
  CircleDollarSign,
  Coffee,
  CreditCard,
  Dog,
  Droplets,
  Dumbbell,
  Film,
  Fuel,
  Gamepad2,
  Gift,
  GraduationCap,
  Heart,
  Home,
  Landmark,
  Music,
  Package,
  Phone,
  PiggyBank,
  Plane,
  ReceiptText,
  Send,
  Shield,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Stethoscope,
  Train,
  TrendingDown,
  TrendingUp,
  Utensils,
  Wallet,
  Wifi,
  Wrench,
  Zap,
} from "lucide-react";

export function normalizeIconKey(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/\+/g, "plus")
    .replace(/[_\-\s]+/g, "")
    .replace(/[^a-z0-9]/g, "");
}

const LUCIDE_ICON_COMPONENTS = {
  Baby,
  Banknote,
  Book,
  Briefcase,
  Building2,
  Bus,
  Car,
  CircleDollarSign,
  Coffee,
  CreditCard,
  Dog,
  Droplets,
  Dumbbell,
  Film,
  Fuel,
  Gamepad2,
  Gift,
  GraduationCap,
  Heart,
  Home,
  Landmark,
  Music,
  Package,
  Phone,
  PiggyBank,
  Plane,
  ReceiptText,
  Send,
  Shield,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Stethoscope,
  Train,
  TrendingDown,
  TrendingUp,
  Utensils,
  Wallet,
  Wifi,
  Wrench,
  Zap,
};

export const LUCIDE_ICON_BY_KEY = Object.entries(LUCIDE_ICON_COMPONENTS).reduce(
  (acc, [name, Icon]) => {
    acc[normalizeIconKey(name)] = Icon;
    return acc;
  },
  {},
);

