import React from "react";
import { Form } from "formik";
import { FormField } from "@/shared/components/form/FormField";
import { AppButton } from "@/shared/components/form/AppButton";
import { GoogleLoginButton } from "../common/GoogleLoginButton";
import { PasswordStrengthMeter } from "../common/PasswordStrengthMeter";
import {
  Alert,
  AlertDescription,
  Button,
  Label,
  Separator,
} from "@/shared/components/app-shadcn";
import { RadioGroup, RadioGroupItem } from "@/components/ui/motion-radio-group";
import { AlertCircle } from "lucide-react";
import { resolveRegisterBannerError } from "../../utils/registerBannerError";
import { authAlertClassName, authInputClassName, authPrimaryButtonClassName } from "./authFormClasses";

export function RegisterFormFields({
  t,
  navigate,
  isSubmitting,
  values,
  errors,
  submitCount,
  setFieldValue,
  setFieldError,
  emailAvailabilityMessage,
  clearEmailAvailability,
  serverError,
  setServerError,
}) {
  const bannerError = resolveRegisterBannerError({
    errors,
    values,
    submitCount,
    emailAvailabilityMessage,
    serverError,
    t,
  });

  const clearFieldFeedback = (name) => {
    if (errors[name]) setFieldError(name, undefined);
    if (serverError) setServerError("");
  };

  return (
    <Form className="space-y-3" noValidate>
      {bannerError ? (
        <Alert variant="destructive" className={authAlertClassName}>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="m-0 whitespace-pre-line">{bannerError}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid grid-cols-2 gap-3">
        <FormField
          name="firstName"
          label={t("auth.register.firstNameLabel")}
          inputClassName={authInputClassName}
          placeholder={t("auth.register.firstNamePlaceholder")}
          autoComplete="given-name"
          onFocusExtra={() => serverError && setServerError("")}
          onChangeExtra={() => clearFieldFeedback("firstName")}
        />
        <FormField
          name="lastName"
          label={t("auth.register.lastNameLabel")}
          inputClassName={authInputClassName}
          placeholder={t("auth.register.lastNamePlaceholder")}
          autoComplete="family-name"
          onFocusExtra={() => serverError && setServerError("")}
          onChangeExtra={() => clearFieldFeedback("lastName")}
        />
      </div>

      <FormField
        name="email"
        type="text"
        label={t("auth.register.emailLabel")}
        inputClassName={authInputClassName}
        placeholder={t("auth.register.emailPlaceholder")}
        autoComplete="email"
        inputMode="email"
        onChangeExtra={() => {
          clearEmailAvailability();
          clearFieldFeedback("email");
        }}
        onFocusExtra={() => serverError && setServerError("")}
      />

      <div className="space-y-1">
        <FormField
          name="password"
          type="password"
          label={t("auth.register.passwordLabel")}
          inputClassName={authInputClassName}
          placeholder={t("auth.register.passwordPlaceholder")}
          autoComplete="new-password"
          onFocusExtra={() => serverError && setServerError("")}
          onChangeExtra={() => clearFieldFeedback("password")}
        />
        <PasswordStrengthMeter password={values.password} />
      </div>

      <FormField
        name="confirmPassword"
        type="password"
        label={t("auth.register.confirmPasswordLabel")}
        inputClassName={authInputClassName}
        placeholder={t("auth.register.confirmPasswordPlaceholder")}
        autoComplete="new-password"
        onFocusExtra={() => serverError && setServerError("")}
        onChangeExtra={() => clearFieldFeedback("confirmPassword")}
      />

      <div className="space-y-1">
        <Label className="text-muted-foreground">{t("auth.register.genderOptional")}</Label>
        <RadioGroup
          value={values.gender || ""}
          onValueChange={(v) => setFieldValue("gender", v)}
          className="flex flex-row flex-wrap gap-4"
        >
          <label className="flex cursor-pointer items-center gap-2 text-sm" htmlFor="reg-gender-female">
            <RadioGroupItem value="female" id="reg-gender-female" />
            <span>{t("auth.register.genderFemale")}</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm" htmlFor="reg-gender-male">
            <RadioGroupItem value="male" id="reg-gender-male" />
            <span>{t("auth.register.genderMale")}</span>
          </label>
        </RadioGroup>
      </div>

      <AppButton type="submit" isLoading={isSubmitting} className={authPrimaryButtonClassName}>
        {t("auth.register.registerButton")}
      </AppButton>

      <div className="flex items-center gap-2 py-1">
        <Separator className="flex-1" />
        <span className="text-muted-foreground text-sm">{t("common.or")}</span>
        <Separator className="flex-1" />
      </div>

      <GoogleLoginButton
        disabled={isSubmitting}
        label={t("auth.register.googleSignup")}
        onError={setServerError}
      />

      <div className="flex items-center justify-center gap-1 pt-1">
        <span className="text-muted-foreground text-sm">{t("auth.register.hasAccount")}</span>
        <Button
          type="button"
          variant="link"
          className="h-auto p-0 text-sm font-medium text-primary"
          onClick={() => navigate("/login")}
        >
          {t("auth.register.login")}
        </Button>
      </div>
    </Form>
  );
}
