import * as Yup from "yup";
import { STRICT_EMAIL_REGEX, passwordRulesSchema } from "./registerSchema";

export const recoveryEmailSchema = Yup.object({
  email: Yup.string()
    .required("auth.validation.emailRequired")
    .test("strict-email", "auth.validation.emailInvalid", (value) =>
      STRICT_EMAIL_REGEX.test((value || "").trim()),
    ),
});

export const newPasswordSchema = Yup.object({
  password: passwordRulesSchema,
  confirmPassword: Yup.string()
    .required("auth.validation.passwordRequired")
    .oneOf([Yup.ref("password")], "auth.validation.passwordsDoNotMatch"),
});
