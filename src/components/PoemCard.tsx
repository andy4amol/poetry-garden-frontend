"use client";

import Link from "next/link";
import { Poem, POEM_TYPE_NAMES } from "@/lib/api";

interface PoemCardProps {
  poem: Poem;
}

export default function PoemCard({ poem }: PoemCardProps) {
  const contentArray = Array.isArray(poem.content) ? poem.content : poem.content.split("\n");
  const snippet = contentArray[0]?.slice(0, 30) + "...";

  return (
    <Link
      href={`/poems/${poem.id}`}
      className="block group"
    >
      <article className="bg-white border border-[#e8e4de] rounded-lg p-6 hover:shadow-lg hover:border-[#d4a574] transition-all duration-300 cursor-pointer">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-xl font-semibold text-[#2d2a26] group-hover:text-[#8b4513] transition-colors">
            {poem.title}
          </h3>
          <span className="text-xs px-2 py-1 bg-[#faf8f5] text-[#6b6b6b] rounded">
            {POEM_TYPE_NAMES[poem.poem_type] || poem.poem_type}
          </span>
        </div>

        <p className="text-[#6b6b6b] text-sm mb-3 italic">
          {poem.author} · {poem.dynasty}
        </p>

        <p className="text-[#2d2a26] text-lg leading-relaxed">
          {snippet}
        </p>
      </article>
    </Link>
  );
}
