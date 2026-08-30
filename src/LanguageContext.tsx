/* oxlint-disable react/only-export-components -- Context、Provider 和 Hook 刻意集中，便于学习与维护。 */
import { createContext, useContext, useEffect, useState } from "react";
import type { PropsWithChildren } from "react";
import i18n from "./i18n";
import { getStoredLanguage, LANGUAGE_STORAGE_KEY } from "./language";
import type { Language } from "./language";

type LanguageContextValue = {
  language: Language;
  changeLanguage: (language: Language) => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: PropsWithChildren) {
  //Lazy initialization: https://react.dev/reference/react/useState#lazy-initialization
  const [language, setLanguage] = useState<Language>(getStoredLanguage);

  //同步 i18n 语言、localStorage 和 document.documentElement.lang,因为这三者并不是响应式的
  useEffect(() => {
    void i18n.changeLanguage(language);
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    document.documentElement.lang = language;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, changeLanguage: setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }

  return context;
}
