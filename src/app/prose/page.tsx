import { getPoems, getDynasties } from "@/lib/api";
import Link from "next/link";
import SearchBar from "@/components/SearchBar";
import DynastyFilter from "@/components/DynastyFilter";
import PoemCard from "@/components/PoemCard";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{
    page?: string;
    dynasty?: string;
  }>;
}

export default async function ProsePage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = parseInt(params.page || "1", 10);
  const dynasty = params.dynasty || "";

  const [poemsData, dynasties] = await Promise.all([
    getPoems(page, 20, dynasty || undefined, "classical"),
    getDynasties(),
  ]);

  const { items: poems, total, page: currentPage, total_pages } = poemsData;

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      {/* Header */}
      <div className="bg-white border-b border-[#e8e4de] py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#2d2a26] mb-6 text-center">
            古文
          </h1>
          <p className="text-[#6b6b6b] text-center mb-6">
            历代散文精选
          </p>
          <div className="max-w-xl mx-auto">
            <SearchBar placeholder="搜索古文..." />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border-b border-[#e8e4de] px-4 sm:px-6 py-4">
        <div className="max-w-6xl mx-auto flex flex-wrap gap-4 items-center justify-between">
          <DynastyFilter
            currentDynasty={dynasty}
            dynasties={dynasties}
            baseUrl="/prose"
          />
          <p className="text-sm text-[#6b6b6b]">
            共 {total} 篇
          </p>
        </div>
      </div>

      {/* Poem Grid */}
      <main className="py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          {poems.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {poems.map((poem) => (
                <PoemCard key={poem.id} poem={poem} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-[#6b6b6b] text-lg">暂无古文</p>
            </div>
          )}
        </div>
      </main>

      {/* Pagination */}
      {total_pages > 1 && (
        <div className="py-8 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto flex justify-center gap-2">
            {currentPage > 1 && (
              <Link
                href={`/prose?page=${currentPage - 1}&dynasty=${dynasty}`}
                className="px-4 py-2 bg-white border border-[#e8e4de] rounded-lg text-[#6b6b6b] hover:border-[#8b4513] hover:text-[#8b4513] transition-colors"
              >
                上一页
              </Link>
            )}
            <span className="px-4 py-2 text-[#6b6b6b]">
              {currentPage} / {total_pages}
            </span>
            {currentPage < total_pages && (
              <Link
                href={`/prose?page=${currentPage + 1}&dynasty=${dynasty}`}
                className="px-4 py-2 bg-white border border-[#e8e4de] rounded-lg text-[#6b6b6b] hover:border-[#8b4513] hover:text-[#8b4513] transition-colors"
              >
                下一页
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
