"use client";

import { useState } from "react";
import { Heart, AlignCenter } from "lucide-react";
import { useCollectionStore } from "@/lib/store";
import { useLanguage } from "@/contexts/LanguageContext";
import { displayText } from "@/lib/display";

interface PoemData {
  id: string;
  title: string;
  title_simplified?: string | null;
  dynasty: string;
  author: { id: string; name: string; bio?: string | null } | null;
  content: string[];
  content_simplified?: string[] | null;
  form_type?: string | null;
  tags: string[];
}

interface PoemReadingClientProps {
  poem: PoemData;
}

export default function PoemReadingClient({ poem }: PoemReadingClientProps) {
  const { language, toggleLanguage } = useLanguage();
  const { collectionIds, addToCollection, removeFromCollection } = useCollectionStore();
  const [showPinyin, setShowPinyin] = useState(false);

  const isCollected = collectionIds.includes(poem.id);
  const displayContent =
    language === "simplified" && poem.content_simplified
      ? poem.content_simplified
      : poem.content;
  const title =
    language === "simplified" && poem.title_simplified
      ? displayText(poem.title_simplified, language)
      : displayText(poem.title, language);

  const handleCollect = () => {
    if (isCollected) {
      removeFromCollection(poem.id);
    } else {
      addToCollection(poem.id);
    }
  };

  return (
    <div className="min-h-screen bg-ricePaper">
      <div className="fixed right-4 top-24 z-50 flex flex-col gap-2">
        <button
          onClick={toggleLanguage}
          className="p-3 bg-white ink-border rounded-full hover:border-vermillion transition-colors"
          title="切换简/繁体"
        >
          <span className="text-xs font-bold">{language === "traditional" ? "简" : "繁"}</span>
        </button>
        <button
          onClick={() => setShowPinyin(!showPinyin)}
          className="p-3 bg-white ink-border rounded-full hover:border-vermillion transition-colors"
          title="显示/隐藏拼音"
        >
          <AlignCenter className="w-4 h-4" />
        </button>
        <button
          onClick={handleCollect}
          className="p-3 bg-white ink-border rounded-full hover:border-vermillion transition-colors"
          title={isCollected ? "取消收藏" : "收藏"}
        >
          <Heart className={`w-4 h-4 ${isCollected ? "fill-vermillion text-vermillion" : ""}`} />
        </button>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-16">
        <article className="bg-white rounded-xl p-8 md:p-12 ink-border">
          <h1 className="text-4xl font-serif text-center text-vermillion mb-4">
            {title}
          </h1>

          <div className="text-center mb-12">
            <p className="text-lg text-ink-500">
              {displayText(poem.author?.name || "佚名", language)}
            </p>
            <p className="text-sm text-ink-400">
              {displayText(poem.dynasty, language)}
              {poem.form_type ? ` · ${displayText(poem.form_type, language)}` : ""}
            </p>
          </div>

          <div className="space-y-6 text-center">
            {displayContent.map((line, idx) => (
              <div key={idx}>
                <p className="text-2xl poetry-text">
                  {displayText(line, language)}
                </p>
                {showPinyin && <p className="text-ink-400 text-sm mt-1">pīnyīn</p>}
              </div>
            ))}
          </div>

          {poem.tags.length > 0 && (
            <div className="flex flex-wrap justify-center gap-2 mt-12 pt-8 border-t border-ink-100">
              {poem.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 text-sm bg-ricePaper-100 text-ink-500 rounded-full"
                >
                  {displayText(tag, language)}
                </span>
              ))}
            </div>
          )}
        </article>

        {poem.author?.bio && (
          <div className="mt-8 bg-white rounded-xl p-6 ink-border">
            <h3 className="text-lg font-serif text-ink-800 mb-2">作者简介</h3>
            <p className="text-ink-600">{displayText(poem.author.bio, language)}</p>
          </div>
        )}
      </div>
    </div>
  );
}
