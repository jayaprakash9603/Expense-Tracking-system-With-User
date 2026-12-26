import React from "react";
import { Formik, Form } from "formik";
import { FormField } from "@/shared/components/form/FormField";
import { AppButton } from "@/shared/components/form/AppButton";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { recoveryEmailSchema } from "../../validation/passwordRecoverySchemas";
import { authInputClassName, authPrimaryButtonClassName } from "./authFormClasses";

export function EmailRecoveryStep({ initialEmail = "", isSending, onSubmit }) {
  const { t } = useLanguage();

  return (
    <Formik
      initialValues={{ email: initialEmail }}
      validationSchema={recoveryEmailSchema}
      onSubmit={(values) => onSubmit(values.email.trim())}
    >
      {() => (
        <Form className="space-y-5" noValidate>
          <FormField
            name="email"
            type="email"
            label={t("auth.login.emailLabel")}
            placeholder={t("auth.login.emailPlaceholder")}
            autoComplete="email"
            inputClassName={authInputClassName}
          />
          <AppButton type="submit" isLoading={isSending} className={authPrimaryButtonClassName}>
            {t("auth.forgotPassword.sendButton")}
          </AppButton>
        </Form>
      )}
    </Formik>
  );
}

export default EmailRecoveryStep;
