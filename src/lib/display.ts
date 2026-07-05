import { Poem } from "@/lib/api";
import { Language, convertText } from "@/lib/i18n";

export function normalizeLines(value: string | string[] | null | undefined): string[] {
  if (!value) return [];
  if (Array.isArray(value)) return value.map(String);
  return value.split(/\r?\n/).filter(Boolean);
}

export function displayText(value: string | null | undefined, language: Language): string {
  return convertText(value || "", language);
}

export function displayPoemTitle(poem: Poem, language: Language): string {
  if (language === "simplified" && poem.title_simplified) {
    return displayText(poem.title_simplified, language);
  }
  return displayText(poem.title, language);
}

export function displayPoemLines(poem: Poem, language: Language): string[] {
  const preferred =
    language === "simplified" && poem.content_simplified
      ? poem.content_simplified
      : poem.content;

  return normalizeLines(preferred).map((line) => displayText(line, language));
}

export function displayPoemAuthor(poem: Poem, language: Language): string {
  if (typeof poem.author === "string") {
    return displayText(poem.author, language);
  }
  return "";
}
