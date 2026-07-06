import Link from "next/link";
import { redirect } from "next/navigation";
import { BookOpen, Library, SearchX, UserRound } from "lucide-react";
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

const hotSearches = ["春", "月", "山水", "思乡", "李白", "苏轼"];

function resultGroupLabel(type: string) {
  if (type === "work") return "作品";
  if (type === "node") return "典籍章节";
  return "相关内容";
}

function resultGroupIcon(type: string) {
  if (type === "node") return Library;
  return BookOpen;
}

export default async function SearchPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const query = params.q?.trim();
  const page = parseInt(params.page || "1", 10);

  if (!query) redirect("/");

  const results = await searchContent(query, page);
  const { items, total, page: currentPage, total_pages } = results;
  const encodedQuery = encodeURIComponent(query);
  const grouped = items.reduce<Record<string, typeof items>>((acc, item) => {
    acc[item.entity_type] ||= [];
    acc[item.entity_type].push(item);
    return acc;
  }, {});
  const relatedAuthors = Array.from(new Set(items.map((item) => cleanDoubledText(item.author)).filter(Boolean))).slice(0, 8);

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
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold tracking-[0.14em] text-[#8b4513]">SEARCH</p>
              <p className="text-[#6b6b6b]">
                关于“{query}”的搜索结果：共 {total} 条
              </p>
            </div>
            <Link href="/authors" className="inline-flex items-center gap-2 text-sm text-[#8b4513] hover:text-[#6d3610]">
              <UserRound className="h-4 w-4" />
              浏览作者
            </Link>
          </div>

          {relatedAuthors.length > 0 && (
            <div className="mb-6 rounded-lg border border-[#e8e4de] bg-white p-4">
              <p className="mb-3 text-sm font-semibold text-[#2d2a26]">相关作者</p>
              <div className="flex flex-wrap gap-2">
                {relatedAuthors.map((author) => (
                  <Link
                    key={author}
                    href={`/search?q=${encodeURIComponent(author)}`}
                    className="rounded-full bg-[#faf8f5] px-3 py-1 text-sm text-[#6b6b6b] hover:text-[#8b4513]"
                  >
                    {author}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {items.length > 0 ? (
            <div className="space-y-8">
              {Object.entries(grouped).map(([type, groupItems]) => {
                const Icon = resultGroupIcon(type);
                return (
                  <section key={type}>
                    <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-[#2d2a26]">
                      <Icon className="h-5 w-5 text-[#8b4513]" />
                      {resultGroupLabel(type)}
                    </h2>
                    <div className="space-y-4">
                      {groupItems.map((item, index) => (
                        <Link
                          key={`${item.entity_type}-${item.entity_id}-${index}`}
                          href={resultHref(item.entity_type, item.entity_id, item.collection_slug)}
                          className="block bg-white border border-[#e8e4de] rounded-lg p-5 hover:border-[#8b4513] hover:shadow-md transition-all"
                        >
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <h3 className="text-xl font-semibold text-[#2d2a26]">
                              {cleanDoubledText(item.title)}
                            </h3>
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
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="rounded-lg border border-[#e8e4de] bg-white px-6 py-14 text-center">
              <SearchX className="mx-auto mb-4 h-10 w-10 text-[#8b4513]" />
              <p className="text-[#2d2a26] text-lg font-semibold">未找到相关内容</p>
              <p className="mt-2 text-[#6b6b6b]">可以换一个诗句、作者名或主题词试试。</p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {hotSearches.map((item) => (
                  <Link
                    key={item}
                    href={`/search?q=${encodeURIComponent(item)}`}
                    className="rounded-full border border-[#e8e4de] bg-[#faf8f5] px-4 py-2 text-sm text-[#6b6b6b] hover:border-[#8b4513] hover:text-[#8b4513]"
                  >
                    {item}
                  </Link>
                ))}
              </div>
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
