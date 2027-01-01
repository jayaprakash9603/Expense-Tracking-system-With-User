const FIELD_LABEL_KEYS = {
  firstName: "auth.register.firstNameLabel",
  lastName: "auth.register.lastNameLabel",
  email: "auth.register.emailLabel",
  password: "auth.register.passwordLabel",
  confirmPassword: "auth.register.confirmPasswordLabel",
};

const getFieldLabel = (field, t) => (FIELD_LABEL_KEYS[field] ? t(FIELD_LABEL_KEYS[field]) : field);

export function formatRegisterFieldErrors(fieldErrors = [], t) {
  return fieldErrors
    .filter((fieldError) => fieldError?.field && fieldError?.message)
    .map((fieldError) => `${getFieldLabel(fieldError.field, t)}: ${fieldError.message}`)
    .join("\n");
}

export function applyRegisterFieldErrors(fieldErrors = [], { setFieldTouched, setFieldError }) {
  fieldErrors
    .filter((fieldError) => fieldError?.field && fieldError?.message)
    .forEach(({ field, message }) => {
      setFieldTouched(field, true, false);
      setFieldError(field, message);
    });
}
