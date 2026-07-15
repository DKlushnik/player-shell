"use client";

import { useTranslation } from "react-i18next";
import type { ValidationIssue } from "./validators";

export function useValidationMessage() {
  const { t } = useTranslation();

  return (issue: ValidationIssue | undefined): string | undefined =>
    issue ? t(`validation.${issue.code}`, issue.params) : undefined;
}
