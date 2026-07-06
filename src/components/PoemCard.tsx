"use client";

import Link from "next/link";
import { Poem, POEM_TYPE_NAMES } from "@/lib/api";
import { useLanguage } from "@/contexts/LanguageContext";
import { displayPoemAuthor, displayPoemLines, displayPoemTitle, displayText } from "@/lib/display";

interface PoemCardProps {
  poem: Poem;
  compact?: boolean;
}

export default function PoemCard({ poem, compact = false }: PoemCardProps) {
  const { language } = useLanguage();
  const contentArray = displayPoemLines(poem, language);
  const snippet = contentArray[0] ? `${contentArray[0].slice(0, 30)}...` : "";
  const title = displayPoemTitle(poem, language);
  const author = displayPoemAuthor(poem, language);
  const dynasty = displayText(poem.dynasty, language);

  return (
    <Link
      href={`/poems/${poem.id}`}
      className="block group"
    >
      <article className={`bg-white border border-[#e8e4de] rounded-lg ${compact ? "p-4" : "p-6"} hover:shadow-lg hover:border-[#d4a574] transition-all duration-300 cursor-pointer`}>
        <div className="flex items-start justify-between mb-3">
          <h3 className={`${compact ? "text-base" : "text-xl"} font-semibold text-[#2d2a26] group-hover:text-[#8b4513] transition-colors`}>
            {title}
          </h3>
          <span className="text-xs px-2 py-1 bg-[#faf8f5] text-[#6b6b6b] rounded">
            {displayText(POEM_TYPE_NAMES[poem.poem_type] || poem.poem_type, language)}
          </span>
        </div>

        <p className="text-[#6b6b6b] text-sm mb-3 italic">
          {author} · {dynasty}
        </p>

        <p className={`text-[#2d2a26] ${compact ? "text-base" : "text-lg"} leading-relaxed`}>
          {snippet}
        </p>
      </article>
    </Link>
  );
}
