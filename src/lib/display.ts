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

// As of v3 the backend no longer ships pre-computed `*_simplified` fields (to
// keep R2 storage under the Cloudflare free-tier cap). Everything renders via
// opencc at runtime through these helpers.
export function displayPoemTitle(poem: Poem, language: Language): string {
  return displayText(poem.title, language);
}

export function displayPoemLines(poem: Poem, language: Language): string[] {
  return normalizeLines(poem.content).map((line) => displayText(line, language));
}

export function displayPoemAuthor(poem: Poem, language: Language): string {
  if (typeof poem.author === "string") {
    return displayText(poem.author, language);
  }
  return "";
}

