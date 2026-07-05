import Link from "next/link";
import { redirect } from "next/navigation";
import { searchContent } from "@/lib/api";
import SearchBar from "@/components/SearchBar";

export const runtime = "edge";
export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{
    q?: string;
    page?: string;
  }>;
}

function cleanDoubledText(value?: string | null) {
  if (!value) return "";
  const parts = value.trim().split(/\s+/);
  if (parts.length >= 2 && parts[0] === parts[1]) return parts[0];
  if (parts.length % 2 === 0) {
    const half = parts.length / 2;
    const left = parts.slice(0, half).join(" ");
    const right = parts.slice(half).join(" ");
    if (left === right) return left;
  }
  return parts[0] || value;
}

function resultHref(type: string, id: string, collectionSlug?: string | null) {
  if (type === "work") return `/poems/${id}`;
  return collectionSlug ? `/classical/${collectionSlug}?node=${id}` : "/classical";
}

export default async function SearchPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const query = params.q?.trim();
  const page = parseInt(params.page || "1", 10);

  if (!query) redirect("/");

  const results = await searchContent(query, page);
  const { items, total, page: currentPage, total_pages } = results;
  const encodedQuery = encodeURIComponent(query);

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      <div className="bg-white border-b border-[#e8e4de] py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#2d2a26] mb-6 text-center">
            搜索结果
          </h1>
          <div className="max-w-xl mx-auto">
            <SearchBar placeholder="搜索诗词、古文、作者..." defaultValue={query} />
          </div>
        </div>
      </div>

      <main className="py-8 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <p className="text-[#6b6b6b] mb-6">
            关于“{query}”的搜索结果：共 {total} 条
          </p>

          {items.length > 0 ? (
            <div className="space-y-4">
              {items.map((item, index) => (
                <Link
                  key={`${item.entity_type}-${item.entity_id}-${index}`}
                  href={resultHref(item.entity_type, item.entity_id, item.collection_slug)}
                  className="block bg-white border border-[#e8e4de] rounded-lg p-5 hover:border-[#8b4513] hover:shadow-md transition-all"
                >
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <h2 className="text-xl font-semibold text-[#2d2a26]">
                      {cleanDoubledText(item.title)}
                    </h2>
                    <span className="text-xs px-2 py-1 bg-[#faf8f5] text-[#6b6b6b] rounded">
                      {item.entity_type === "work" ? "作品" : "古籍"}
                    </span>
                    {item.collection && (
                      <span className="text-xs text-[#8b4513]">{item.collection}</span>
                    )}
                  </div>
                  <p className="text-sm text-[#6b6b6b] mb-3">
                    {[cleanDoubledText(item.author), item.dynasty, item.genre].filter(Boolean).join(" · ")}
                  </p>
                  {item.snippet && (
                    <p className="text-[#4a4640] leading-relaxed line-clamp-3">
                      {item.snippet}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-[#6b6b6b] text-lg">未找到相关内容</p>
            </div>
          )}

          {total_pages > 1 && (
            <div className="mt-8 flex justify-center gap-2">
              {currentPage > 1 && (
                <Link
                  href={`/search?q=${encodedQuery}&page=${currentPage - 1}`}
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
                  href={`/search?q=${encodedQuery}&page=${currentPage + 1}`}
                  className="px-4 py-2 bg-white border border-[#e8e4de] rounded-lg text-[#6b6b6b] hover:border-[#8b4513] hover:text-[#8b4513] transition-colors"
                >
                  下一页
                </Link>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
