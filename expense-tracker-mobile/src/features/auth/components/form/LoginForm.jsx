import React, { useState } from "react";
import { Formik, Form } from "formik";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { loginUserAction } from "@/redux/auth/auth.actions";
import { loginSchema, loginInitialValues } from "../../validation/loginSchema";
import { FormField } from "@/shared/components/form/FormField";
import { AppButton } from "@/shared/components/form/AppButton";
import { resolveGoogleSignInClientId } from "@/config/auth/googleOAuth";
import { GoogleLoginButton } from "../common/GoogleLoginButton";
import { Alert, AlertDescription, Button, Checkbox, Separator } from "@/shared/components/app-shadcn";
import { AlertCircle } from "lucide-react";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { authInputClassName, authPrimaryButtonClassName } from "./authFormClasses";

export function LoginForm() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const googleClientId = resolveGoogleSignInClientId();
  const [serverError, setServerError] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = async (values, { setSubmitting }) => {
    setServerError("");
    const result = await dispatch(loginUserAction({ data: values }));

    if (!result.success) {
      const flow = result.data || {};
      if (flow.mfaRequired) {
        navigate("/mfa", {
          state: { mfaToken: flow.mfaToken, email: flow.email || values.email },
        });
        setSubmitting(false);
        return;
      }

      if (flow.twoFactorRequired) {
        navigate(
          `/otp-verification?mode=login&email=${encodeURIComponent(flow.email || values.email)}`,
        );
        setSubmitting(false);
        return;
      }

      if (result.error === "OAUTH_NO_PASSWORD") {
        navigate(`/create-password?email=${encodeURIComponent(values.email)}`);
        setSubmitting(false);
        return;
      }

      setServerError(result.error);
    } else {
      const payload = result.data || {};
      const isAdmin =
        payload.currentMode === "ADMIN" ||
        payload.role === "ADMIN" ||
        payload.user?.role === "ADMIN";
      navigate(isAdmin ? "/admin/dashboard" : "/dashboard");
    }
    setSubmitting(false);
  };

  const getDisplayError = (errors, submitCount) => {
    if (submitCount > 0 && errors.email && errors.password) return t("auth.validation.allFieldsRequired");
    if (submitCount > 0 && errors.email) return t(errors.email);
    if (submitCount > 0 && errors.password) return t(errors.password);
    if (serverError) {
      return typeof serverError === "string" && serverError.startsWith("auth.errors.")
        ? t(serverError)
        : serverError;
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <h2 className="text-2xl font-semibold">{t("auth.login.title")}</h2>
        <p className="text-sm text-muted-foreground">{t("auth.login.subtitle")}</p>
      </div>

      <Formik
        initialValues={loginInitialValues}
        validationSchema={loginSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting, errors, submitCount }) => {
          const displayError = getDisplayError(errors, submitCount);

          return (
            <Form className="space-y-5" noValidate>
              {displayError ? (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{displayError}</AlertDescription>
                </Alert>
              ) : null}

              {googleClientId ? (
                <>
                  <div className="flex items-center gap-2 py-1">
                    <Separator className="flex-1" />
                    <span className="text-muted-foreground text-sm">{t("common.or")}</span>
                    <Separator className="flex-1" />
                  </div>
                  <GoogleLoginButton disabled={isSubmitting} />
                </>
              ) : null}

              <FormField
                name="email"
                type="text"
                label={t("auth.login.emailLabel")}
                placeholder={t("auth.login.emailPlaceholder")}
                autoComplete="email"
                inputClassName={authInputClassName}
                onFocusExtra={() => serverError && setServerError("")}
                onChangeExtra={() => serverError && setServerError("")}
              />

              <FormField
                name="password"
                type="password"
                label={t("auth.login.passwordLabel")}
                placeholder={t("auth.login.passwordPlaceholder")}
                autoComplete="current-password"
                inputClassName={authInputClassName}
                onFocusExtra={() => serverError && setServerError("")}
                onChangeExtra={() => serverError && setServerError("")}
              />

              <div className="flex items-center justify-between gap-3">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
                  <Checkbox
                    checked={rememberMe}
                    onCheckedChange={(checked) => setRememberMe(checked === true)}
                    className="border-muted-foreground/50 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
                  />
                  <span>{t("auth.login.rememberMe")}</span>
                </label>
                <Button
                  type="button"
                  variant="link"
                  className="h-auto p-0 text-sm font-medium text-primary"
                  onClick={() => navigate("/forgot-password")}
                >
                  {t("auth.login.forgotPassword")}
                </Button>
              </div>

              <AppButton type="submit" isLoading={isSubmitting} className={authPrimaryButtonClassName}>
                {t("auth.login.loginButton")}
              </AppButton>

              <div className="flex items-center justify-center gap-1 pt-1">
                <span className="text-muted-foreground text-sm">
                  {t("auth.login.noAccount")}
                </span>
                <Button
                  type="button"
                  variant="link"
                  className="h-auto p-0 text-sm font-medium text-primary"
                  onClick={() => navigate("/register")}
                >
                  {t("auth.login.register")}
                </Button>
              </div>
            </Form>
          );
        }}
      </Formik>
    </div>
  );
}

export default LoginForm;
