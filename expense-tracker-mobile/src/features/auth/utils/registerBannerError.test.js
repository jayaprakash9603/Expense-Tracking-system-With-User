import { describe, expect, it } from "vitest";
import { resolveRegisterBannerError } from "./registerBannerError";

const messages = {
  "auth.register.firstNameLabel": "First Name",
  "auth.register.lastNameLabel": "Last Name",
  "auth.register.emailLabel": "Email",
  "auth.register.passwordLabel": "Password",
  "auth.register.confirmPasswordLabel": "Confirm Password",
  "auth.validation.firstNameRequired": "First name is required",
  "auth.validation.firstNameMinLength": "First name must be at least 2 characters",
  "auth.validation.lastNameRequired": "Last name is required",
  "auth.validation.emailInvalid": "Enter a valid email",
  "auth.validation.passwordMinLength": "Password must be at least 8 characters",
  "auth.validation.allFieldsRequired": "Enter all the mandatory fields",
};

const t = (key) => messages[key] ?? key;

const validValues = {
  firstName: "Asha",
  lastName: "Rao",
  email: "asha@example.com",
  password: "Secret@123",
  confirmPassword: "Secret@123",
};

const resolve = (overrides) =>
  resolveRegisterBannerError({
    errors: {},
    values: validValues,
    submitCount: 0,
    emailAvailabilityMessage: "",
    serverError: "",
    t,
    ...overrides,
  });

describe("resolveRegisterBannerError", () => {
  it("shows nothing before the first submit", () => {
    expect(resolve({ errors: { firstName: "auth.validation.firstNameMinLength" } })).toBeNull();
  });

  it("lists every invalid field with its label after submit", () => {
    const result = resolve({
      submitCount: 1,
      values: { ...validValues, firstName: "A", email: "bad", password: "short" },
      errors: {
        firstName: "auth.validation.firstNameMinLength",
        email: "auth.validation.emailInvalid",
        password: "auth.validation.passwordMinLength",
      },
    });
    expect(result).toBe(
      [
        "First Name: First name must be at least 2 characters",
        "Email: Enter a valid email",
        "Password: Password must be at least 8 characters",
      ].join("\n"),
    );
  });

  it("collapses to the all-fields message when two or more required fields are empty", () => {
    const result = resolve({
      submitCount: 1,
      values: { ...validValues, firstName: "", lastName: "", email: "bad" },
      errors: {
        firstName: "auth.validation.firstNameRequired",
        lastName: "auth.validation.lastNameRequired",
        email: "auth.validation.emailInvalid",
      },
    });
    expect(result).toBe(
      ["Enter all the mandatory fields", "Email: Enter a valid email"].join("\n"),
    );
  });

  it("shows the email availability message after submit", () => {
    const result = resolve({
      submitCount: 1,
      emailAvailabilityMessage: "This email is already taken",
    });
    expect(result).toBe("This email is already taken");
  });

  it("prefers the server error over client messages", () => {
    const result = resolve({
      submitCount: 1,
      serverError: "Email: Email domain is not allowed",
      errors: { firstName: "auth.validation.firstNameMinLength" },
    });
    expect(result).toBe("Email: Email domain is not allowed");
  });
});
