"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import SearchBar from "@/components/SearchBar";
import { ContentCollection, getCollections } from "@/lib/api";
import { useLanguage } from "@/contexts/LanguageContext";

export default function ProsePage() {
  const [collections, setCollections] = useState<ContentCollection[]>([]);
  const [loading, setLoading] = useState(true);
  const { convertText } = useLanguage();

  useEffect(() => {
    Promise.all([getCollections("essay"), getCollections("primer")])
      .then(([essays, primers]) => setCollections([...essays, ...primers]))
      .catch(() => setCollections([]))
      .finally(() => setLoading(false));
  }, []);

  const total = collections.reduce((sum, item) => sum + (item.item_count || 0), 0);

  // Render through opencc so titles/descriptions reflect the user's chosen script.
  const titleOf = (item: ContentCollection) =>
    convertText(item.title_traditional || "");
  const descriptionOf = (item: ContentCollection) =>
    convertText(item.description_traditional || "");

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      <div className="bg-white border-b border-[#e8e4de] py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#2d2a26] mb-6 text-center">
            {convertText("古文")}
          </h1>
          <p className="text-[#6b6b6b] text-center mb-6">
            {convertText("古文观止、蒙学读本与笔记小品")}
          </p>
          <div className="max-w-xl mx-auto">
            <SearchBar placeholder={convertText("搜索古文...")} />
          </div>
        </div>
      </div>

      <div className="bg-white border-b border-[#e8e4de] px-4 sm:px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <p className="text-sm text-[#6b6b6b]">
            {convertText(`共 ${collections.length} 部，约 ${total} 段`)}
          </p>
          <Link href="/classical" className="text-sm text-[#8b4513] hover:text-[#6d3610]">
            {convertText("查看经典")}
          </Link>
        </div>
      </div>

      <main className="py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <div className="col-span-full text-center py-20 text-[#6b6b6b]">
              {convertText("加载中...")}
            </div>
          ) : (
            collections.map((item) => (
              <Link
                key={item.id}
                href={`/classical/${item.slug}`}
                className="bg-white border border-[#e8e4de] rounded-lg p-6 hover:shadow-lg hover:border-[#d4a574] transition-all"
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <h2 className="text-xl font-semibold text-[#2d2a26]">
                    {titleOf(item)}
                  </h2>
                  <span className="shrink-0 text-xs px-2 py-1 bg-[#faf8f5] text-[#6b6b6b] rounded">
                    {item.type === "essay" ? convertText("小品") : convertText("蒙学")}
                  </span>
                </div>
                <p className="text-sm text-[#6b6b6b] mb-4">
                  {convertText(`${item.item_count || 0} 段`)}
                </p>
                {descriptionOf(item) && (
                  <p className="text-[#4a4640] leading-relaxed line-clamp-4">
                    {descriptionOf(item)}
                  </p>
                )}
              </Link>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
