import React, { useState } from "react";
import { Formik } from "formik";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { registerUserAction } from "@/redux/auth/auth.actions";
import { registerSchema, registerInitialValues } from "../../validation/registerSchema";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { toast } from "@/shared/components/overlay/AppToast";
import { useRegisterEmailAvailability } from "../../hooks/useRegisterEmailAvailability";
import {
  applyRegisterFieldErrors,
  formatRegisterFieldErrors,
} from "../../utils/registerServerErrors";
import { resolvePostLoginPath } from "../../utils/loginFlowNavigation";
import { RegisterFormFields } from "./RegisterFormFields";

const sanitizeName = (s) => s?.replace(/[<>]/g, "").trim();

export function RegisterForm() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [serverError, setServerError] = useState("");
  const { emailAvailabilityMessage, clearEmailAvailability, verifyEmailAvailable } =
    useRegisterEmailAvailability(t);

  const handleSubmit = async (values, helpers) => {
    const { setSubmitting } = helpers;
    setServerError("");
    const emailOk = await verifyEmailAvailable(values.email);
    if (!emailOk) {
      setSubmitting(false);
      return;
    }
    const payload = {
      firstName: sanitizeName(values.firstName),
      lastName: sanitizeName(values.lastName),
      email: values.email?.trim(),
      password: values.password?.trim(),
    };
    if (values.gender) payload.gender = values.gender;
    const result = await dispatch(registerUserAction({ data: payload }));
    if (result.success) {
      const redirectUrl = sessionStorage.getItem("redirectAfterLogin");
      toast.success(t("auth.register.success"));
      if (redirectUrl) {
        sessionStorage.removeItem("redirectAfterLogin");
        navigate(redirectUrl, { replace: true });
      } else {
        navigate(resolvePostLoginPath(result.data), { replace: true });
      }
    } else if (result.fieldErrors?.length) {
      applyRegisterFieldErrors(result.fieldErrors, helpers);
      setServerError(formatRegisterFieldErrors(result.fieldErrors, t));
    } else {
      setServerError(result.error);
    }
    setSubmitting(false);
  };

  return (
    <div className="space-y-3">
      <h2 className="text-center text-2xl font-semibold">{t("auth.register.title")}</h2>

      <Formik
        initialValues={registerInitialValues}
        validationSchema={registerSchema}
        validateOnChange={false}
        validateOnBlur={false}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting, values, errors, submitCount, setFieldValue, setFieldError }) => (
          <RegisterFormFields
            t={t}
            navigate={navigate}
            isSubmitting={isSubmitting}
            values={values}
            errors={errors}
            submitCount={submitCount}
            setFieldValue={setFieldValue}
            setFieldError={setFieldError}
            emailAvailabilityMessage={emailAvailabilityMessage}
            clearEmailAvailability={clearEmailAvailability}
            serverError={serverError}
            setServerError={setServerError}
          />
        )}
      </Formik>
    </div>
  );
}

export default RegisterForm;
