"use client";

import Link from "next/link";
import { Poem } from "@/lib/api";
import { useLanguage } from "@/contexts/LanguageContext";
import { displayPoemAuthor, displayPoemLines, displayPoemTitle, displayText } from "@/lib/display";

interface PoemDisplayProps {
  poem: Poem;
  showTranslation?: boolean;
  vertical?: boolean;
}

export default function PoemDisplay({ poem, showTranslation = true, vertical = false }: PoemDisplayProps) {
  const { language } = useLanguage();
  const contentText = displayPoemLines(poem, language).join("\n");
  const title = displayPoemTitle(poem, language);
  const author = displayPoemAuthor(poem, language);

  return (
    <div className={`${vertical ? "vertical-text" : ""} max-w-3xl mx-auto px-0 sm:px-4`}>
      <header className="text-center mb-8 md:mb-12">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#2d2a26] mb-4">
          {title}
        </h1>
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 text-[#6b6b6b] text-sm sm:text-base">
          <Link href={`/authors/${poem.author_id}`} className="hover:text-[#8b4513] transition-colors">
            {author}
          </Link>
          <span>·</span>
          <span>{displayText(poem.dynasty, language)}</span>
          <span>·</span>
          <span className="capitalize">{displayText(poem.poem_type, language)}</span>
        </div>
      </header>

      <div className="bg-white rounded-lg p-4 sm:p-6 md:p-10 lg:p-12 shadow-sm border border-[#e8e4de]">
        <div className="poem-text text-xl sm:text-2xl md:text-3xl leading-loose sm:leading-loose md:leading-relaxed text-[#2d2a26] whitespace-pre-line">
          {contentText}
        </div>

        {showTranslation && poem.translation && (
          <div className="mt-12 pt-8 border-t border-[#e8e4de]">
            <h3 className="text-sm uppercase tracking-wider text-[#8b4513] mb-4">
              Translation
            </h3>
            <p className="text-lg text-[#6b6b6b] italic leading-relaxed">
              {displayText(poem.translation, language)}
            </p>
          </div>
        )}

        {poem.annotation && (
          <div className="mt-8 pt-8 border-t border-[#e8e4de]">
            <h3 className="text-sm uppercase tracking-wider text-[#8b4513] mb-4">
              Notes
            </h3>
            <p className="text-base text-[#6b6b6b] leading-relaxed">
              {displayText(poem.annotation, language)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
