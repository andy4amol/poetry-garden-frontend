"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, Heart } from "lucide-react";
import { getCompactWorksByIds, compactPoemsToPoems, Poem } from "@/lib/api";
import { useCollectionStore } from "@/lib/store";
import { useLanguage } from "@/contexts/LanguageContext";
import { displayPoemAuthor, displayPoemTitle, displayText } from "@/lib/display";

function CompactPoemLink({ poem }: { poem: Poem }) {
  const { language } = useLanguage();

  return (
    <Link
      href={`/poems/${poem.id}`}
      className="block rounded-lg border border-[#e8e4de] bg-white px-4 py-3 hover:border-[#8b4513] hover:shadow-sm"
    >
      <p className="font-semibold text-[#2d2a26] truncate">{displayPoemTitle(poem, language)}</p>
      <p className="text-sm text-[#6b6b6b] truncate">
        {displayPoemAuthor(poem, language)} · {displayText(poem.dynasty, language)}
      </p>
    </Link>
  );
}

export default function HomePersonalShelf() {
  const { collectionIds, readingHistory } = useCollectionStore();
  const { convertText } = useLanguage();
  const [collections, setCollections] = useState<Poem[]>([]);
  const [history, setHistory] = useState<Poem[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function loadShelf() {
      try {
        const ids = Array.from(new Set([...collectionIds.slice(0, 3), ...readingHistory.slice(0, 3)]));
        if (!ids.length) return;
        const resp = await getCompactWorksByIds(ids);
        if (!cancelled) {
          const poems = compactPoemsToPoems(resp.items);
          const idToPoem = new Map(poems.map((p) => [p.id, p]));
          setHistory(readingHistory.slice(0, 3).map((id) => idToPoem.get(id)).filter((p): p is Poem => Boolean(p)));
          setCollections(collectionIds.slice(0, 3).map((id) => idToPoem.get(id)).filter((p): p is Poem => Boolean(p)));
        }
      } catch {
        if (!cancelled) {
          setCollections([]);
          setHistory([]);
        }
      }
    }

    loadShelf();
    return () => {
      cancelled = true;
    };
  }, [collectionIds, readingHistory]);

  if (collections.length === 0 && history.length === 0) {
    return null;
  }

  return (
    <section className="px-4 sm:px-6 py-12 bg-[#f5f0e8] border-y border-[#e8e4de]">
      <div className="max-w-6xl mx-auto grid gap-6 lg:grid-cols-2">
        {history.length > 0 && (
          <div>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-[#2d2a26] flex items-center gap-2">
                <Clock className="h-5 w-5 text-[#8b4513]" />
                {convertText("最近阅读")}
              </h2>
              <Link href="/collections" className="text-sm text-[#8b4513] hover:text-[#6d3610]">
                {convertText("查看全部")}
              </Link>
            </div>
            <div className="grid gap-3">
              {history.map((poem) => (
                <CompactPoemLink key={poem.id} poem={poem} />
              ))}
            </div>
          </div>
        )}

        {collections.length > 0 && (
          <div>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-[#2d2a26] flex items-center gap-2">
                <Heart className="h-5 w-5 text-[#8b4513]" />
                {convertText("收藏续读")}
              </h2>
              <Link href="/collections" className="text-sm text-[#8b4513] hover:text-[#6d3610]">
                {convertText("管理收藏")}
              </Link>
            </div>
            <div className="grid gap-3">
              {collections.map((poem) => (
                <CompactPoemLink key={poem.id} poem={poem} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
