"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, ChevronRight } from "lucide-react";
import { ContentCollection, getCollections } from "@/lib/api";
import { useLanguage } from "@/contexts/LanguageContext";

const typeLabels: Record<string, string> = {
  classics: "经典",
  primer: "蒙学",
  essay: "笔记",
  poetry: "诗集",
  ci: "词集",
};

export default function ClassicalPage() {
  const [collections, setCollections] = useState<ContentCollection[]>([]);
  const [loading, setLoading] = useState(true);
  const { language, convertText } = useLanguage();

  useEffect(() => {
    getCollections()
      .then((data) => setCollections(data.filter((item) => ["classics", "primer", "essay"].includes(item.type))))
      .catch(() => setCollections([]))
      .finally(() => setLoading(false));
  }, []);

  const grouped = useMemo(() => {
    return collections.reduce<Record<string, ContentCollection[]>>((acc, item) => {
      acc[item.type] ||= [];
      acc[item.type].push(item);
      return acc;
    }, {});
  }, [collections]);

  const titleOf = (item: ContentCollection) =>
    language === "traditional" ? item.title_traditional : item.title_simplified;

  const descriptionOf = (item: ContentCollection) =>
    language === "traditional" ? item.description_traditional : item.description_simplified;

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      <header className="py-12 px-4 sm:px-6 bg-white border-b border-[#e8e4de]">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#2d2a26] text-center">
            {convertText("典籍古文")}
          </h1>
          <p className="text-[#6b6b6b] text-center mt-3">
            {convertText("四书五经、蒙学读本、古文选本与笔记小品")}
          </p>
        </div>
      </header>

      <main className="py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-10">
          {loading ? (
            <div className="text-center py-20 text-[#6b6b6b]">{convertText("加载中...")}</div>
          ) : collections.length === 0 ? (
            <div className="text-center py-20 text-[#6b6b6b]">{convertText("暂无典籍数据")}</div>
          ) : (
            Object.entries(grouped).map(([type, items]) => (
              <section key={type}>
                <h2 className="text-xl font-bold text-[#2d2a26] mb-4">
                  {convertText(typeLabels[type] || type)}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.map((item) => (
                    <Link
                      key={item.id}
                      href={`/classical/${item.slug}`}
                      className="group bg-white border border-[#e8e4de] rounded-lg p-5 hover:border-[#8b4513] hover:shadow-md transition-all"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-[#faf8f5] text-[#8b4513] flex items-center justify-center flex-shrink-0">
                          <BookOpen className="w-5 h-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-3">
                            <h3 className="text-lg font-semibold text-[#2d2a26] truncate">
                              {titleOf(item)}
                            </h3>
                            <ChevronRight className="w-4 h-4 text-[#9ca3af] group-hover:text-[#8b4513] flex-shrink-0" />
                          </div>
                          <p className="text-sm text-[#6b6b6b] mt-1">
                            {item.item_count ? convertText(`${item.item_count} 段内容`) : convertText("可阅读")}
                          </p>
                          {descriptionOf(item) && (
                            <p className="text-sm text-[#6b6b6b] mt-3 line-clamp-3">
                              {descriptionOf(item)}
                            </p>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
