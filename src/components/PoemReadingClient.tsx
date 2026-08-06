"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, Heart, Languages, Minus, Plus, Search, UserRound } from "lucide-react";
import { FontSize, useCollectionStore, usePreferencesStore } from "@/lib/store";
import { useLanguage } from "@/contexts/LanguageContext";
import { displayText } from "@/lib/display";
import { isCjk, pairLine, type PinyinTone } from "@/lib/pinyin";

interface PoemData {
  id: string;
  title: string;
  title_simplified?: string | null;
  dynasty: string;
  author: { id: string; name: string; bio?: string | null } | null;
  content: string[];
  content_simplified?: string[] | null;
  poem_type?: string;
  form_type?: string | null;
  tags: string[];
}

interface RelatedPoemData {
  id: string;
  title: string;
  title_simplified?: string | null;
  author: string;
  dynasty: string;
}

interface PoemReadingClientProps {
  poem: PoemData;
  relatedPoems?: RelatedPoemData[];
}

export default function PoemReadingClient({ poem, relatedPoems = [] }: PoemReadingClientProps) {
  const { language, toggleLanguage } = useLanguage();
  const { collectionIds, addToCollection, removeFromCollection, addToHistory } = useCollectionStore();
  const { fontSize, setFontSize } = usePreferencesStore();

  // "off" | "symbol" | "num" | "none" — defaults to off to keep the
  // default reading view clean for users who don't read Chinese.
  const [pinyinTone, setPinyinTone] = useState<PinyinTone | "off">("off");

  const isCollected = collectionIds.includes(poem.id);
  // When language = simplified, prefer the cached `_simplified` content. But
  // since the v3 catalog no longer ships simplified variants (opencc is
  // applied at runtime in the front-end), fall back to the traditional
  // array and let displayText() convert each line per-character.
  const displayContent =
    language === "simplified" && poem.content_simplified && poem.content_simplified.length > 0
      ? poem.content_simplified
      : poem.content;
  const title =
    language === "simplified" && poem.title_simplified
      ? displayText(poem.title_simplified, language)
      : displayText(poem.title, language);
  const readableAuthor = displayText(poem.author?.name || "佚名", language);
  const readableDynasty = displayText(poem.dynasty, language);

  // Build char→pinyin pairs once per content+tone change. Skipped when off.
  const pinyinRows = useMemo(
    () =>
      pinyinTone === "off"
        ? null
        : displayContent.map((line) => pairLine(line, { toneType: pinyinTone })),
    [displayContent, pinyinTone]
  );

  const fontSizeClass: Record<FontSize, string> = {
    small: "text-xl",
    medium: "text-2xl",
    large: "text-3xl",
  };

  useEffect(() => {
    addToHistory(poem.id);
  }, [addToHistory, poem.id]);

  const handleCollect = async () => {
    try {
      if (isCollected) {
        await removeFromCollection(poem.id);
      } else {
        await addToCollection(poem.id);
      }
    } catch {
      // Cloud sync is best-effort; the local Zustand store has already
      // applied the change, so a network failure is not a UX bug.
    }
  };

  const cycleFontSize = (direction: "up" | "down") => {
    const sizes: FontSize[] = ["small", "medium", "large"];
    const index = sizes.indexOf(fontSize);
    const nextIndex = direction === "up" ? Math.min(sizes.length - 1, index + 1) : Math.max(0, index - 1);
    setFontSize(sizes[nextIndex]);
  };

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-[#e8e4de] bg-white/95 px-3 py-2 backdrop-blur md:inset-x-auto md:bottom-auto md:right-4 md:top-24 md:border md:rounded-lg md:flex md:flex-col md:gap-2">
        <div className="mx-auto grid max-w-md grid-cols-5 gap-2 md:flex md:flex-col">
        <button
          onClick={toggleLanguage}
          className="min-h-11 min-w-11 rounded-lg border border-[#e8e4de] bg-white p-3 text-[#6b6b6b] hover:border-[#8b4513] hover:text-[#8b4513]"
          title="切换简/繁体"
        >
          <Languages className="mx-auto h-4 w-4" />
        </button>
        <button
          onClick={() => cycleFontSize("down")}
          className="min-h-11 min-w-11 rounded-lg border border-[#e8e4de] bg-white p-3 text-[#6b6b6b] hover:border-[#8b4513] hover:text-[#8b4513] disabled:opacity-40"
          disabled={fontSize === "small"}
          title="缩小字号"
        >
          <Minus className="mx-auto h-4 w-4" />
        </button>
        <button
          onClick={() => cycleFontSize("up")}
          className="min-h-11 min-w-11 rounded-lg border border-[#e8e4de] bg-white p-3 text-[#6b6b6b] hover:border-[#8b4513] hover:text-[#8b4513] disabled:opacity-40"
          disabled={fontSize === "large"}
          title="放大字号"
        >
          <Plus className="mx-auto h-4 w-4" />
        </button>
          <button
            onClick={() =>
              setPinyinTone((t) =>
                t === "off" ? "symbol" : t === "symbol" ? "num" : t === "num" ? "none" : "off"
              )
            }
            className="min-h-11 min-w-11 rounded-lg border border-[#e8e4de] bg-white p-3 text-[#6b6b6b] hover:border-[#8b4513] hover:text-[#8b4513]"
            title={`拼音:${pinyinTone === "off" ? "关" : pinyinTone === "symbol" ? "声调符号" : pinyinTone === "num" ? "数字 1234" : "无调"}`}
          >
            <span className="block text-[10px] font-semibold tracking-wider">
              {pinyinTone === "off" ? "注" : pinyinTone === "symbol" ? "拼" : pinyinTone === "num" ? "pīn" : "PIN"}
            </span>
          </button>
          <button
            onClick={handleCollect}
            className="min-h-11 min-w-11 rounded-lg border border-[#e8e4de] bg-white p-3 text-[#6b6b6b] hover:border-[#8b4513] hover:text-[#8b4513]"
            title={isCollected ? "取消收藏" : "收藏"}
          >
            <Heart className={`mx-auto h-4 w-4 ${isCollected ? "fill-[#8b4513] text-[#8b4513]" : ""}`} />
          </button>
        </div>
      </div>

      <main className="mx-auto max-w-6xl px-4 py-8 pb-24 sm:px-6 md:py-12">
        <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <article className="bg-white rounded-lg border border-[#e8e4de] p-6 md:p-12">
          <div className="mb-10 text-center">
          <h1 className="text-4xl font-serif text-center text-[#8b4513] mb-4">
            {title}
          </h1>

            <p className="text-lg text-[#6b6b6b]">{readableAuthor}</p>
            <p className="text-sm text-[#888]">
              {readableDynasty}
              {poem.form_type ? ` · ${displayText(poem.form_type, language)}` : ""}
            </p>
          </div>

          <div className="space-y-6 text-center">
            {displayContent.map((line, idx) => (
              <div key={idx}>
                <p className={`${fontSizeClass[fontSize]} leading-loose tracking-normal text-[#2d2a26] pb-1`}>
                  {pinyinRows
                    ? pinyinRows[idx].map(({ char, pinyin }, ci) =>
                        pinyin ? (
                          <ruby key={ci} className="mr-1">
                            {char}
                            <rt className="text-[0.5em] text-[#8b4513]/80 font-medium">{pinyin}</rt>
                          </ruby>
                        ) : (
                          <span key={ci}>{char}</span>
                        )
                      )
                    : displayText(line, language)}
                </p>
              </div>
            ))}
          </div>

          {poem.tags.length > 0 && (
            <div className="flex flex-wrap justify-center gap-2 mt-12 pt-8 border-t border-[#e8e4de]">
              {poem.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/search?q=${encodeURIComponent(tag)}`}
                  className="px-3 py-1 text-sm bg-[#faf8f5] text-[#6b6b6b] rounded-full hover:text-[#8b4513]"
                >
                  {displayText(tag, language)}
                </Link>
              ))}
            </div>
          )}
        </article>

        <aside className="space-y-4">
          {poem.author?.bio && (
            <section className="rounded-lg border border-[#e8e4de] bg-white p-5">
              <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-[#2d2a26]">
                <UserRound className="h-5 w-5 text-[#8b4513]" />
                作者简介
              </h2>
              <p className="text-sm leading-7 text-[#6b6b6b]">{displayText(poem.author.bio, language)}</p>
              {poem.author.id && (
                <Link href={`/authors/${poem.author.id}`} className="mt-4 inline-block text-sm text-[#8b4513] hover:text-[#6d3610]">
                  查看全部作品
                </Link>
              )}
            </section>
          )}

          <section className="rounded-lg border border-[#e8e4de] bg-white p-5">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-[#2d2a26]">
              <BookOpen className="h-5 w-5 text-[#8b4513]" />
              热度相关推荐
            </h2>
            <div className="grid gap-2 text-sm">
              {relatedPoems.map((related) => {
                const relatedTitle =
                  language === "simplified" && related.title_simplified
                    ? displayText(related.title_simplified, language)
                    : displayText(related.title, language);
                return (
                  <Link
                    key={related.id}
                    href={`/poems/${related.id}`}
                    className="rounded-lg bg-[#faf8f5] px-3 py-2 text-[#6b6b6b] hover:text-[#8b4513]"
                  >
                    <span className="block font-medium text-[#2d2a26]">{relatedTitle}</span>
                    <span>{displayText(related.author, language)} · {displayText(related.dynasty, language)}</span>
                  </Link>
                );
              })}
              <Link href={`/poems?dynasty=${encodeURIComponent(poem.dynasty)}`} className="rounded-lg bg-[#faf8f5] px-3 py-2 text-[#6b6b6b] hover:text-[#8b4513]">
                同朝代作品：{readableDynasty}
              </Link>
              <Link href={`/poems?type=${encodeURIComponent(poem.poem_type || "")}`} className="rounded-lg bg-[#faf8f5] px-3 py-2 text-[#6b6b6b] hover:text-[#8b4513]">
                同体裁作品
              </Link>
              <Link href={`/search?q=${encodeURIComponent(title)}`} className="rounded-lg bg-[#faf8f5] px-3 py-2 text-[#6b6b6b] hover:text-[#8b4513] flex items-center gap-2">
                <Search className="h-4 w-4" />
                搜索相关内容
              </Link>
            </div>
          </section>
        </aside>
        </div>
      </main>
    </div>
  );
}
