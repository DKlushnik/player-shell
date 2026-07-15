"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { I18nextProvider } from "react-i18next";
import { useTenant } from "@/tenant/TenantContext";
import { createI18n, toLanguage } from "./config";

export function I18nProvider({ children }: { children: ReactNode }) {
  const { locale } = useTenant();

  const [i18n] = useState(() => createI18n(locale));
  const currentLocale = useRef(locale);

  useEffect(() => {
    if (currentLocale.current !== locale) {
      currentLocale.current = locale;
      i18n.changeLanguage(toLanguage(locale));
    }
  }, [i18n, locale]);

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
