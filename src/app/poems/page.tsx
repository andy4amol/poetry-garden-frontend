import { getCompactWorks, compactPoemsToPoems, getDynasties } from "@/lib/api";
import Link from "next/link";
import SearchBar from "@/components/SearchBar";
import DynastyFilter from "@/components/DynastyFilter";
import PoemCard from "@/components/PoemCard";

export const runtime = "edge";
export const dynamic = "force-dynamic";

const poemTypeFilters = [
  { value: "", label: "全部" },
  { value: "shi", label: "诗" },
  { value: "ci", label: "词" },
  { value: "qu", label: "曲" },
];

interface PageProps {
  searchParams: Promise<{
    page?: string;
    dynasty?: string;
    type?: string;
  }>;
}

export default async function PoemsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = parseInt(params.page || "1", 10);
  const dynasty = params.dynasty || "";
  const poemType = params.type || "";

  const [worksData, dynasties] = await Promise.all([
    getCompactWorks(page, 20, poemType || undefined, dynasty || undefined),
    getDynasties(),
  ]);

  const { items: works, total, page: currentPage, total_pages } = worksData;
  const poems = compactPoemsToPoems(works);

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      {/* Header */}
      <div className="bg-white border-b border-[#e8e4de] py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#2d2a26] mb-6 text-center">
            诗词大全
          </h1>
          <div className="max-w-xl mx-auto">
            <SearchBar placeholder="搜索诗词..." />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border-b border-[#e8e4de] px-4 sm:px-6 py-4">
        <div className="max-w-6xl mx-auto flex flex-wrap gap-4 items-center justify-between">
          <div className="flex flex-wrap gap-4">
            {/* Poem Type Filter */}
            <div className="flex gap-2">
              {poemTypeFilters.map((filter) => (
                <Link
                  key={filter.value}
                  href={`/poems?type=${filter.value}${dynasty ? `&dynasty=${dynasty}` : ""}`}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    (poemType || "") === filter.value
                      ? "bg-[#8b4513] text-white"
                      : "bg-[#faf8f5] text-[#6b6b6b] hover:bg-[#e8e4de]"
                  }`}
                >
                  {filter.label}
                </Link>
              ))}
            </div>

            {/* Dynasty Filter */}
            <DynastyFilter
              currentDynasty={dynasty}
              dynasties={dynasties}
              baseUrl="/poems"
            />
          </div>

          <p className="text-sm text-[#6b6b6b]">
            共 {total} 首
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
              <p className="text-[#6b6b6b] text-lg">暂无诗词</p>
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
                href={`/poems?page=${currentPage - 1}&dynasty=${dynasty}&type=${poemType}`}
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
                href={`/poems?page=${currentPage + 1}&dynasty=${dynasty}&type=${poemType}`}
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
