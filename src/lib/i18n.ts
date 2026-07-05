import { Converter as createTraditionalToSimplifiedConverter } from "opencc-js/t2cn";

export type Language = "simplified" | "traditional";

type ConverterFunction = (text: string) => string;

const traditionalToSimplified = createTraditionalToSimplifiedConverter({ from: "tw", to: "cn" });
let simplifiedToTraditional: ConverterFunction | null = null;
let traditionalConverterPromise: Promise<void> | null = null;

export function toSimplified(text: string): string {
  return traditionalToSimplified(text);
}

export function toTraditional(text: string): string {
  return simplifiedToTraditional ? simplifiedToTraditional(text) : text;
}

export function convertText(text: string, language: Language): string {
  return language === "traditional" ? toTraditional(text) : toSimplified(text);
}

export function ensureTraditionalConverter(): Promise<void> {
  if (simplifiedToTraditional) return Promise.resolve();

  traditionalConverterPromise ||= import("opencc-js/cn2t").then((module) => {
    simplifiedToTraditional = module.Converter({ from: "cn", to: "tw" });
  });

  return traditionalConverterPromise;
}
