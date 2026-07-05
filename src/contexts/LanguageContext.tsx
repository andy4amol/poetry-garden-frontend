"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { convertText, ensureTraditionalConverter, Language } from "@/lib/i18n";

interface LanguageContextType {
  language: Language;
  toggleLanguage: () => void;
  convertText: (text: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const STORAGE_KEY = "chinese-poetry-language";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("simplified");
  const [mounted, setMounted] = useState(false);
  const [, setConverterVersion] = useState(0);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "simplified" || stored === "traditional") {
      setLanguage(stored);
      if (stored === "traditional") {
        ensureTraditionalConverter().then(() => setConverterVersion((version) => version + 1));
      }
    }
    setMounted(true);
  }, []);

  const toggleLanguage = () => {
    const newLanguage = language === "simplified" ? "traditional" : "simplified";
    setLanguage(newLanguage);
    localStorage.setItem(STORAGE_KEY, newLanguage);
    if (newLanguage === "traditional") {
      ensureTraditionalConverter().then(() => setConverterVersion((version) => version + 1));
    }
  };

  const handleConvertText = (text: string) => {
    return convertText(text, language);
  };

  if (!mounted) {
    return (
      <LanguageContext.Provider
        value={{ language: "simplified", toggleLanguage, convertText: (t) => convertText(t, "simplified") }}
      >
        {children}
      </LanguageContext.Provider>
    );
  }

  return (
    <LanguageContext.Provider
      value={{ language, toggleLanguage, convertText: handleConvertText }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
