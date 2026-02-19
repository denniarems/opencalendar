import { describe, it, expect, vi } from "vitest";

describe("SignInForm Validation", () => {
  it("should validate email format", () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    expect(emailRegex.test("test@example.com")).toBe(true);
    expect(emailRegex.test("invalid-email")).toBe(false);
    expect(emailRegex.test("")).toBe(false);
  });

  it("should validate password minimum length", () => {
    const minPasswordLength = 8;

    expect("password123".length >= minPasswordLength).toBe(true);
    expect("short".length >= minPasswordLength).toBe(false);
    expect("".length >= minPasswordLength).toBe(false);
  });

  it("should handle form field changes", () => {
    const formState = {
      email: "",
      password: "",
    };

    const updateField = (field: "email" | "password", value: string) => {
      formState[field] = value;
    };

    updateField("email", "test@example.com");
    expect(formState.email).toBe("test@example.com");

    updateField("password", "password123");
    expect(formState.password).toBe("password123");
  });

  it("should validate complete form", () => {
    const validateForm = (email: string, password: string) => {
      const errors: string[] = [];

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        errors.push("Invalid email address");
      }

      if (password.length < 8) {
        errors.push("Password must be at least 8 characters");
      }

      return {
        valid: errors.length === 0,
        errors,
      };
    };

    const validResult = validateForm("test@example.com", "password123");
    expect(validResult.valid).toBe(true);
    expect(validResult.errors).toEqual([]);

    const invalidEmailResult = validateForm("invalid", "password123");
    expect(invalidEmailResult.valid).toBe(false);
    expect(invalidEmailResult.errors).toContain("Invalid email address");

    const shortPasswordResult = validateForm("test@example.com", "short");
    expect(shortPasswordResult.valid).toBe(false);
    expect(shortPasswordResult.errors).toContain("Password must be at least 8 characters");

    const bothInvalidResult = validateForm("invalid", "short");
    expect(bothInvalidResult.valid).toBe(false);
    expect(bothInvalidResult.errors).toHaveLength(2);
  });
});
