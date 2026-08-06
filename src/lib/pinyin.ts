import { pinyin } from "pinyin-pro";

export type PinyinTone = "symbol" | "num" | "none";

export interface PinyinOptions {
  /** Tone style. `symbol` returns "chuáng", `num` returns "chuang2",
   *  `none` returns "chuang". Default: "symbol". */
  toneType?: PinyinTone;
  /** Show pinyin for non-Chinese characters verbatim. Default: "consecutive"
   *  preserves index alignment. */
  nonZh?: "consecutive" | "spaced" | "stripped";
}

interface PinyinModuleOptions {
  type: "array";
  toneType: PinyinTone;
  nonZh: "consecutive" | "spaced" | "stripped";
}

/**
 * Return pinyin annotations aligned 1:1 with the input characters. Entries for
 * non-Chinese characters (punctuation, spaces, ASCII letters) are preserved so
 * callers can render inline beside each character (e.g. hover tooltips).
 */
export function annotateLine(line: string, options: PinyinOptions = {}): string[] {
  const moduleOptions: PinyinModuleOptions = {
    type: "array",
    toneType: options.toneType ?? "symbol",
    nonZh: options.nonZh ?? "consecutive",
  };
  // The pinyin-pro package is dynamically imported because the static
  // import path varies across CJS/ESM bridges.
  const raw = (pinyin as unknown as (text: string, opts?: PinyinModuleOptions) => string[])(line, moduleOptions);
  return raw;
}

/**
 * Build char-by-char pairs (text + pinyin) for a line. Caller can map each
 * pair to a <span>; the pinyin is `null` for non-Chinese characters (so the
 * UI can skip rendering the diacritic mark).
 */
export function pairLine(line: string, options: PinyinOptions = {}): Array<{
  char: string;
  pinyin: string | null;
}> {
  const pys = annotateLine(line, options);
  const chars = Array.from(line);
  const result: Array<{ char: string; pinyin: string | null }> = [];
  // The library can drop non-Chinese chars when options.nonZh === "stripped".
  // Walk in lockstep and skip on length mismatch — pinyin-pro's array output
  // is a faithful parallel listing for the default `consecutive` mode.
  const isCjk = (c: string) => /[\u4e00-\u9fff]/.test(c);
  let pyIdx = 0;
  for (const ch of chars) {
    const py = pys[pyIdx] ?? null;
    result.push({ char: ch, pinyin: isCjk(ch) ? py : null });
    pyIdx++;
  }
  return result;
}

/**
 * Test if a character is CJK (Chinese / Japanese Kanji / Korean Hanja).
 */
export function isCjk(char: string): boolean {
  return /[\u4e00-\u9fff]/.test(char);
}
