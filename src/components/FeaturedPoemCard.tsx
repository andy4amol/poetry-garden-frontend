"use client";

import Link from "next/link";
import { Poem } from "@/lib/api";
import { useLanguage } from "@/contexts/LanguageContext";
import { displayPoemAuthor, displayPoemLines, displayPoemTitle, displayText } from "@/lib/display";

interface FeaturedPoemCardProps {
  poem: Poem;
}

export default function FeaturedPoemCard({ poem }: FeaturedPoemCardProps) {
  const { language, convertText } = useLanguage();
  const content = displayPoemLines(poem, language).slice(0, 4).join("\n") || convertText("暂无内容");

  return (
    <Link href={`/poems/${poem.id}`} className="block group">
      <article className="bg-[#faf8f5] rounded-lg p-8 md:p-12 hover:shadow-lg transition-all duration-300 border border-[#e8e4de]">
        <header className="text-center mb-8">
          <h3 className="text-3xl font-bold text-[#2d2a26] mb-3 group-hover:text-[#8b4513] transition-colors">
            {displayPoemTitle(poem, language)}
          </h3>
          <p className="text-[#6b6b6b]">
            {displayPoemAuthor(poem, language)} · {displayText(poem.dynasty, language)}
          </p>
        </header>

        <div className="poem-text text-center text-[#2d2a26] max-w-2xl mx-auto whitespace-pre-line">
          {content}
        </div>

        <div className="text-center mt-8">
          <span className="inline-block px-6 py-2 border border-[#8b4513] text-[#8b4513] rounded-full hover:bg-[#8b4513] hover:text-white transition-colors">
            {convertText("阅读全文")} →
          </span>
        </div>
      </article>
    </Link>
  );
}
