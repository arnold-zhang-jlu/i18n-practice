export const LANGUAGE_STORAGE_KEY = 'preferred-language'

export const supportedLanguages = ['zh', 'en'] as const
export type Language = (typeof supportedLanguages)[number]

export function isSupportedLanguage(value: string | null): value is Language {
  return supportedLanguages.includes(value as Language)
}

export function getStoredLanguage(): Language {
  const storedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY)
  return isSupportedLanguage(storedLanguage) ? storedLanguage : 'zh'
}
