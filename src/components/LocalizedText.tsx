"use client";

import { useLanguage } from "@/contexts/LanguageContext";

interface LocalizedTextProps {
  text?: string | null;
}

export default function LocalizedText({ text }: LocalizedTextProps) {
  const { convertText } = useLanguage();
  return <>{convertText(text || "")}</>;
}
