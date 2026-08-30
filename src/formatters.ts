import type { Language } from './language'

const localeByLanguage: Record<Language, string> = {
  zh: 'zh-CN',
  en: 'en-US',
}

export function formatDate(value: Date, language: Language) {
  return new Intl.DateTimeFormat(localeByLanguage[language], {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  }).format(value)
}

export function formatNumber(value: number, language: Language) {
  return new Intl.NumberFormat(localeByLanguage[language]).format(value)
}

export function formatCurrency(value: number, language: Language) {
  return new Intl.NumberFormat(localeByLanguage[language], {
    style: 'currency',
    currency: 'CNY',
  }).format(value)
}
