import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import enCommon from './locales/en/common.json'
import enOverview from './locales/en/overview.json'
import enTodo from './locales/en/todo.json'
import zhCommon from './locales/zh/common.json'
import zhOverview from './locales/zh/overview.json'
import zhTodo from './locales/zh/todo.json'
import { getStoredLanguage } from './language'

i18n.use(initReactI18next).init({
  resources: {
    zh: {
      common: zhCommon,
      todo: zhTodo,
      overview: zhOverview,
    },
    en: {
      common: enCommon,
      todo: enTodo,
      overview: enOverview,
    },
  },
  ns: ['common', 'todo', 'overview'],
  defaultNS: 'common',
  lng: getStoredLanguage(),
  fallbackLng: 'zh',
  interpolation: { escapeValue: false },
})

export default i18n
