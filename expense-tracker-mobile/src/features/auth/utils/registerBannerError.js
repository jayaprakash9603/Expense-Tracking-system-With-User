import { formatRegisterFieldErrors } from "./registerServerErrors";

const REQUIRED_FIELD_NAMES = ["firstName", "lastName", "email", "password", "confirmPassword"];

export function resolveRegisterBannerError({
  errors,
  values,
  submitCount,
  emailAvailabilityMessage,
  serverError,
  t,
}) {
  if (serverError) {
    if (
      typeof serverError === "string" &&
      (serverError.startsWith("auth.errors.") || serverError.startsWith("demo."))
    ) {
      return t(serverError);
    }
    return serverError;
  }
  if (submitCount === 0) return null;

  const invalidNames = REQUIRED_FIELD_NAMES.filter((name) => errors[name]);
  const missingNames = invalidNames.filter((name) => !values[name]);
  const showAllRequired = missingNames.length >= 2;
  const listedNames = showAllRequired ? invalidNames.filter((name) => values[name]) : invalidNames;

  const fieldErrors = listedNames.map((name) => ({ field: name, message: t(errors[name]) }));

  const lines = [
    showAllRequired ? t("auth.validation.allFieldsRequired") : "",
    formatRegisterFieldErrors(fieldErrors, t),
    emailAvailabilityMessage || "",
  ];

  return lines.filter(Boolean).join("\n") || null;
}
