import { createInstance, type i18n as I18nInstance } from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";

export const SUPPORTED_LANGUAGES = ["en"] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];
export const FALLBACK_LANGUAGE: Language = "en";

const resources = {
  en: { translation: en },
} as const;

export function toLanguage(locale: string): Language {
  const base = locale.toLowerCase().split("-")[0];
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(base)
    ? (base as Language)
    : FALLBACK_LANGUAGE;
}

export function createI18n(locale: string): I18nInstance {
  const instance = createInstance();
  instance.use(initReactI18next).init({
    resources,
    lng: toLanguage(locale),
    fallbackLng: FALLBACK_LANGUAGE,
    supportedLngs: SUPPORTED_LANGUAGES,
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
  });
  return instance;
}
