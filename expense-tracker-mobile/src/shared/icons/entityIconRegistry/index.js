import { Package, CircleDollarSign } from "lucide-react";
import { normalizeIconKey, LUCIDE_ICON_BY_KEY } from "./lucideIconMap";
import { CATEGORY_LEGACY_ALIASES, PAYMENT_METHOD_LEGACY_ALIASES } from "./legacyAliases";

export { normalizeIconKey } from "./lucideIconMap";
export { CATEGORY_LEGACY_ALIASES, PAYMENT_METHOD_LEGACY_ALIASES } from "./legacyAliases";

function resolveAlias(map, iconKey) {
  if (!iconKey) return null;
  const normalized = normalizeIconKey(iconKey);
  return map[iconKey] || map[normalized] || null;
}

function resolveLucideByName(iconKey) {
  if (!iconKey) return null;
  const normalized = normalizeIconKey(iconKey);
  return LUCIDE_ICON_BY_KEY[normalized] || null;
}

export function getCategoryIconComponent(iconKey) {
  return (
    resolveLucideByName(iconKey) ||
    resolveAlias(CATEGORY_LEGACY_ALIASES, iconKey) ||
    Package
  );
}

export function getPaymentMethodIconComponent(iconKey) {
  return (
    resolveLucideByName(iconKey) ||
    resolveAlias(PAYMENT_METHOD_LEGACY_ALIASES, iconKey) ||
    CircleDollarSign
  );
}

export function getEntityIconComponent(entityType, iconKey) {
  if (String(entityType || "").toLowerCase() === "paymentmethod") {
    return getPaymentMethodIconComponent(iconKey);
  }
  return getCategoryIconComponent(iconKey);
}

export const CATEGORY_ICON_MAP = CATEGORY_LEGACY_ALIASES;
export const PAYMENT_METHOD_ICON_MAP = PAYMENT_METHOD_LEGACY_ALIASES;
export const ENTITY_ICON_NAME_MAP = LUCIDE_ICON_BY_KEY;
export const DEFAULT_CATEGORY_ICON = Package;
export const DEFAULT_PAYMENT_METHOD_ICON = CircleDollarSign;
