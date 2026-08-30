/**
 * 国际化配置文件
 */

import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./locales/en.json";
import zh from "./locales/zh.json";

i18n.use(initReactI18next).init({
  /**
   * 支持哪些语系
   */
  resources: {
    zh: { translation: zh },
    en: { translation: en },
  },
  /**
   * 默认语言
   */
  lng: "zh",
  fallbackLng: "zh",
  /**
   *interpolation: { escapeValue:翻译文本中的插值变量不会由 i18next 再进行 HTML 转义。 false },
})
   */
  interpolation: { escapeValue: false },
});

export default i18n;
