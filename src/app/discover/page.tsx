"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { getCompactWorks, compactPoemsToPoems, getCompactPopular, getDynasties, Poem, Dynasty } from "@/lib/api";
import PoemCard from "@/components/PoemCard";
import SearchBar from "@/components/SearchBar";

import { toTraditional } from "@/lib/i18n";

const poemTypes = [
  { id: "all", name: "全部" },
  { id: "shi", name: "诗" },
  { id: "ci", name: "词" },
  { id: "qu", name: "曲" },
];

function DiscoverContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialDynasty = searchParams.get("dynasty") || "";
  const initialQuery = searchParams.get("q") || "";
  const initialType = searchParams.get("type") || "all";

  const [dynasties, setDynasties] = useState<Dynasty[]>([]);
  const [dynasty, setDynasty] = useState(initialDynasty);
  const [poemType, setPoemType] = useState(initialType);
  const [poems, setPoems] = useState<Poem[]>([]);
  const [popularIntro, setPopularIntro] = useState<Poem[]>([]);
  const [popularPoetry, setPopularPoetry] = useState<Poem[]>([]);
  const [popularCi, setPopularCi] = useState<Poem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    async function fetchDynasties() {
      try {
        const data = await getDynasties();
        setDynasties(data);
      } catch (e) {
        console.error("Failed to fetch dynasties:", e);
      }
    }
    fetchDynasties();
  }, []);

  useEffect(() => {
    async function fetchPopular() {
      try {
        const [intro, poetry, ci] = await Promise.all([
          getCompactPopular("intro", 1, 4),
          getCompactPopular("poetry", 1, 4),
          getCompactPopular("ci", 1, 4),
        ]);
        setPopularIntro(compactPoemsToPoems(intro.items));
        setPopularPoetry(compactPoemsToPoems(poetry.items));
        setPopularCi(compactPoemsToPoems(ci.items));
      } catch (e) {
        console.error("Failed to fetch popular poems:", e);
      }
    }
    fetchPopular();
  }, []);

  useEffect(() => {
    async function fetchPoems() {
      setLoading(true);
      try {
        const dynastyParam = dynasty || undefined;
        const typeParam = poemType === "all" ? undefined : poemType;

        let data;
        if (initialQuery) {
          // The compact endpoint now backs the search-bucket scheme, so the
          // simplified input must be converted to traditional before querying.
          const traditionalQuery = toTraditional(initialQuery);
          data = await getCompactWorks(1, 20, undefined, undefined, traditionalQuery);
          if (data.items.length === 0) {
            data = await getCompactWorks(1, 20, undefined, undefined, initialQuery);
          }
        } else {
          data = await getCompactWorks(page, 20, typeParam, dynastyParam);
        }
        setPoems(compactPoemsToPoems(data.items));
        setTotalPages(data.total_pages);
      } catch (error) {
        console.error("Failed to fetch poems:", error);
        setPoems([]);
      } finally {
        setLoading(false);
      }
    }

    fetchPoems();
  }, [dynasty, poemType, page, initialQuery]);

  const handleDynastyChange = (newDynasty: string) => {
    setDynasty(newDynasty);
    setPage(1);
    const params = new URLSearchParams(searchParams.toString());
    if (newDynasty) {
      params.set("dynasty", newDynasty);
    } else {
      params.delete("dynasty");
    }
    router.push(`/discover?${params.toString()}`);
  };

  const handleTypeChange = (newType: string) => {
    setPoemType(newType);
    setPage(1);
    const params = new URLSearchParams(searchParams.toString());
    if (newType && newType !== "all") {
      params.set("type", newType);
    } else {
      params.delete("type");
    }
    router.push(`/discover?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      {/* Header */}
      <header className="py-16 px-6 bg-white border-b border-[#e8e4de]">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold text-[#2d2a26] mb-8 text-center">
            发现诗词
          </h1>
          <SearchBar initialValue={initialQuery} />
        </div>
      </header>

      {/* Filters */}
      <div className="py-8 px-6 bg-[#faf8f5] border-b border-[#e8e4de]">
        <div className="max-w-6xl mx-auto">
          {/* Dynasty Filter */}
          <div className="flex flex-wrap gap-2 mb-4">
            <button
              onClick={() => handleDynastyChange("")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                !dynasty
                  ? "bg-[#8b4513] text-white"
                  : "bg-white text-[#6b6b6b] border border-[#e8e4de] hover:border-[#8b4513] hover:text-[#8b4513]"
              }`}
            >
              全部
            </button>
            {dynasties.map((d) => (
              <button
                key={d.id}
                onClick={() => handleDynastyChange(d.name)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  dynasty === d.name
                    ? "bg-[#8b4513] text-white"
                    : "bg-white text-[#6b6b6b] border border-[#e8e4de] hover:border-[#8b4513] hover:text-[#8b4513]"
                }`}
              >
                {d.name_zh}
              </button>
            ))}
          </div>

          {/* Type Filter */}
          <div className="flex flex-wrap gap-2">
            {poemTypes.map((type) => (
              <button
                key={type.id}
                onClick={() => handleTypeChange(type.id)}
                className={`px-4 py-2 rounded-full transition-all duration-300 ${
                  poemType === type.id
                    ? "bg-[#8b4513] text-white shadow-md"
                    : "bg-white text-[#6b6b6b] border border-[#e8e4de] hover:border-[#8b4513] hover:text-[#8b4513]"
                }`}
              >
                {type.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results */}
      <main className="py-12 px-6">
        <div className="max-w-6xl mx-auto">
          {!initialQuery && page === 1 && !loading && (
            <section id="popular" className="mb-12">
              <div className="mb-6">
                <p className="text-sm font-semibold tracking-[0.14em] text-[#8b4513]">POPULAR</p>
                <h2 className="text-2xl font-bold text-[#2d2a26]">热度发现</h2>
              </div>
              <div className="grid gap-6 lg:grid-cols-3">
                {[
                  { title: "入门必读", items: popularIntro },
                  { title: "热门诗词", items: popularPoetry },
                  { title: "热门宋词", items: popularCi },
                ].map((group) => (
                  <div key={group.title}>
                    <h3 className="mb-3 text-lg font-bold text-[#2d2a26]">{group.title}</h3>
                    <div className="grid gap-3">
                      {group.items.map((poem) => (
                        <PoemCard key={poem.id} poem={poem} compact />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-pulse text-[#6b6b6b]">加载中...</div>
            </div>
          ) : poems.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-[#6b6b6b] text-lg">未找到诗词</p>
              <p className="text-[#9ca3af] mt-2">请调整筛选条件</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {poems.map((poem, index) => (
                  <div
                    key={poem.id}
                    className="animate-fade-in"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <PoemCard poem={poem} />
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-12">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 bg-white border border-[#e8e4de] rounded-lg hover:border-[#8b4513] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    上一页
                  </button>
                  <span className="px-4 py-2 text-[#6b6b6b]">
                    第 {page} 页，共 {totalPages} 页
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-4 py-2 bg-white border border-[#e8e4de] rounded-lg hover:border-[#8b4513] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    下一页
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default function DiscoverPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#faf8f5] flex items-center justify-center">Loading...</div>}>
      <DiscoverContent />
    </Suspense>
  );
}
