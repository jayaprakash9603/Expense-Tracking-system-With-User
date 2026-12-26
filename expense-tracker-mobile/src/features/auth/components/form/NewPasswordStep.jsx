import React from "react";
import { Formik, Form } from "formik";
import { FormField } from "@/shared/components/form/FormField";
import { AppButton } from "@/shared/components/form/AppButton";
import { Button } from "@/shared/components/app-shadcn";
import { AlertCircle, ArrowLeft, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { newPasswordSchema } from "../../validation/passwordRecoverySchemas";
import { authInputClassName, authPrimaryButtonClassName } from "./authFormClasses";

const initialPasswordValues = { password: "", confirmPassword: "" };

const doPasswordsMatch = ({ password, confirmPassword }) =>
  Boolean(confirmPassword) && password === confirmPassword;

export function NewPasswordStep({ isCreatingPassword, isSaving, onSubmit, onBack }) {
  const { t } = useLanguage();
  const submitLabel = isCreatingPassword
    ? t("auth.forgotPassword.createButton")
    : t("auth.forgotPassword.resetButton");

  return (
    <Formik
      initialValues={initialPasswordValues}
      validationSchema={newPasswordSchema}
      onSubmit={(values) => onSubmit(values.password)}
    >
      {({ values, errors, touched }) => (
        <Form className="space-y-5" noValidate>
          <FormField
            name="password"
            type="password"
            label={t("auth.forgotPassword.newPasswordLabel")}
            placeholder={t("auth.forgotPassword.newPasswordPlaceholder")}
            autoComplete="new-password"
            inputClassName={authInputClassName}
          />
          <div className="space-y-2">
            <FormField
              name="confirmPassword"
              type="password"
              label={t("auth.register.confirmPasswordLabel")}
              placeholder={t("auth.forgotPassword.confirmPasswordPlaceholder")}
              autoComplete="new-password"
              inputClassName={authInputClassName}
            />
            {doPasswordsMatch(values) ? (
              <p className="flex items-center gap-1.5 text-sm font-medium text-emerald-600">
                <CheckCircle2 className="h-4 w-4" />
                {t("auth.forgotPassword.passwordsMatch")}
              </p>
            ) : null}
            {touched.confirmPassword && errors.confirmPassword ? (
              <p className="flex items-center gap-1.5 text-sm font-medium text-destructive">
                <AlertCircle className="h-4 w-4" />
                {t(errors.confirmPassword)}
              </p>
            ) : null}
          </div>
          <AppButton type="submit" isLoading={isSaving} className={authPrimaryButtonClassName}>
            {submitLabel}
          </AppButton>
          <Button
            type="button"
            variant="link"
            className="h-auto w-full gap-1.5 p-0 text-sm font-normal text-muted-foreground hover:text-primary"
            onClick={onBack}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t("auth.forgotPassword.backToOtp")}
          </Button>
        </Form>
      )}
    </Formik>
  );
}

export default NewPasswordStep;
