export type Language = "en" | "am"

export const LANGUAGE_COOKIE = "ee_lang"

export function normalizeLanguage(value: string | undefined | null): Language {
  return value === "am" ? "am" : "en"
}
