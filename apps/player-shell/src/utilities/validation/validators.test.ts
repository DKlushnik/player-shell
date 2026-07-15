import { describe, expect, it } from "vitest";
import { ValidationCode, email, minLength, required, runValidators } from "./validators";

describe("required", () => {
  it("fails on empty string", () => {
    expect(required("")).toEqual({ code: ValidationCode.Required });
  });

  it("fails on whitespace-only string", () => {
    expect(required("   ")).toEqual({ code: ValidationCode.Required });
  });

  it("passes on a non-empty string", () => {
    expect(required("hello")).toBeUndefined();
  });
});

describe("email", () => {
  it("fails on a malformed address", () => {
    expect(email("not-an-email")).toEqual({ code: ValidationCode.Email });
  });

  it("fails on an address missing a domain", () => {
    expect(email("user@")).toEqual({ code: ValidationCode.Email });
  });

  it("passes on a valid address", () => {
    expect(email("user@example.com")).toBeUndefined();
  });
});

describe("minLength", () => {
  it("fails when the value is shorter than the minimum", () => {
    expect(minLength(6)("abc")).toEqual({ code: ValidationCode.MinLength, params: { min: 6 } });
  });

  it("passes when the value meets the minimum", () => {
    expect(minLength(6)("abcdef")).toBeUndefined();
  });
});

describe("runValidators", () => {
  it("returns the first failing issue in order", () => {
    const issue = runValidators("", [required, email]);
    expect(issue).toEqual({ code: ValidationCode.Required });
  });

  it("returns undefined when every validator passes", () => {
    expect(runValidators("user@example.com", [required, email])).toBeUndefined();
  });
});
