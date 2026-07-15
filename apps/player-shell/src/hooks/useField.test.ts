import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useField, validateAll } from "./useField";
import { ValidationCode, required } from "@/utilities/validation/validators";

describe("useField", () => {
  it("starts empty, untouched and without an issue", () => {
    const { result } = renderHook(() => useField({ validators: [required] }));

    expect(result.current.value).toBe("");
    expect(result.current.touched).toBe(false);
    expect(result.current.issue).toBeUndefined();
  });

  it("does not validate on setValue before the field has been touched", () => {
    const { result } = renderHook(() => useField({ validators: [required] }));

    act(() => result.current.setValue(""));

    expect(result.current.issue).toBeUndefined();
  });

  it("validate() runs the validators and marks the field touched", () => {
    const { result } = renderHook(() => useField({ validators: [required] }));

    act(() => {
      result.current.validate();
    });

    expect(result.current.touched).toBe(true);
    expect(result.current.issue).toEqual({ code: ValidationCode.Required });
  });

  it("re-validates on every change once touched", () => {
    const { result } = renderHook(() => useField({ validators: [required] }));

    act(() => result.current.validate());
    expect(result.current.issue).toEqual({ code: ValidationCode.Required });

    act(() => result.current.setValue("hello"));
    expect(result.current.issue).toBeUndefined();
  });

  it("reset() restores the initial value and clears touched/issue", () => {
    const { result } = renderHook(() => useField({ initialValue: "basic", validators: [required] }));

    act(() => result.current.setValue("pro"));
    act(() => result.current.validate());
    act(() => result.current.reset());

    expect(result.current.value).toBe("basic");
    expect(result.current.touched).toBe(false);
    expect(result.current.issue).toBeUndefined();
  });

  it("supports non-string values (e.g. a radio group)", () => {
    const { result } = renderHook(() => useField<"basic" | "pro">({ initialValue: "basic" }));

    act(() => result.current.setValue("pro"));

    expect(result.current.value).toBe("pro");
  });
});

describe("validateAll", () => {
  it("returns false and validates every field when one is invalid", () => {
    const { result: valid } = renderHook(() => useField({ validators: [required], initialValue: "x" }));
    const { result: invalid } = renderHook(() => useField({ validators: [required] }));

    let isValid = true;
    act(() => {
      isValid = validateAll([valid.current, invalid.current]);
    });

    expect(isValid).toBe(false);
    expect(valid.current.touched).toBe(true);
    expect(invalid.current.touched).toBe(true);
    expect(invalid.current.issue).toEqual({ code: ValidationCode.Required });
  });

  it("returns true when every field is valid", () => {
    const { result: a } = renderHook(() => useField({ validators: [required], initialValue: "x" }));
    const { result: b } = renderHook(() => useField({ validators: [required], initialValue: "y" }));

    let isValid = false;
    act(() => {
      isValid = validateAll([a.current, b.current]);
    });

    expect(isValid).toBe(true);
  });
});
