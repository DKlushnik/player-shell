export enum ValidationCode {
  Required = "required",
  Email = "email",
  MinLength = "minLength",
}

export interface ValidationIssue {
  code: ValidationCode;
  params?: Record<string, string | number>;
}

export type Validator<T = string> = (value: T) => ValidationIssue | undefined;

export const runValidators = <T>(
    value: T,
    validators: Validator<T>[],
): ValidationIssue | undefined => {
  for (const validator of validators) {
    const issue = validator(value);
    if (issue) {
      return issue;
    }
  }

  return undefined;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const required: Validator = (value) =>
  value.trim() ? undefined : { code: ValidationCode.Required };

export const email: Validator = (value) =>
  EMAIL_RE.test(value) ? undefined : { code: ValidationCode.Email };

export const minLength =
  (n: number): Validator =>
  (value) =>
    value.length >= n ? undefined : { code: ValidationCode.MinLength, params: { min: n } };
