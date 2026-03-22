import Link from "next/link";
import { redirect } from "next/navigation";
import { searchPoems, getAuthors } from "@/lib/api";
import SearchBar from "@/components/SearchBar";
import PoemCard from "@/components/PoemCard";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{
    q?: string;
    page?: string;
  }>;
}

export default async function SearchPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const query = params.q;
  const page = parseInt(params.page || "1", 10);

  if (!query) {
    redirect("/");
  }

  const [searchResults, authors] = await Promise.all([
    searchPoems(query, page),
    getAuthors(),
  ]);

  const { items: poems, total, page: currentPage, total_pages } = searchResults;

  // Filter authors by query
  const filteredAuthors = authors.filter((a) =>
    a.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      {/* Header */}
      <div className="bg-white border-b border-[#e8e4de] py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#2d2a26] mb-6 text-center">
            搜索结果
          </h1>
          <div className="max-w-xl mx-auto">
            <SearchBar placeholder="搜索诗词、诗人..." defaultValue={query} />
          </div>
        </div>
      </div>

      <main className="py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          {/* Search Summary */}
          <div className="mb-8">
            <p className="text-[#6b6b6b]">
              关于"{query}"的搜索结果：共 {total} 首诗词
            </p>
          </div>

          {/* Author Results */}
          {filteredAuthors.length > 0 && (
            <section className="mb-10">
              <h2 className="text-xl font-bold text-[#2d2a26] mb-4 pb-2 border-b border-[#e8e4de]">
                诗人
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {filteredAuthors.map((author) => (
                  <Link
                    key={author.id}
                    href={`/authors/${author.id}`}
                    className="bg-white rounded-lg p-4 border border-[#e8e4de] hover:border-[#8b4513] hover:shadow-md transition-all"
                  >
                    <h3 className="font-semibold text-[#2d2a26] truncate">
                      {author.name}
                    </h3>
                    <p className="text-sm text-[#6b6b6b]">{author.dynasty}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Poem Results */}
          <section>
            <h2 className="text-xl font-bold text-[#2d2a26] mb-4 pb-2 border-b border-[#e8e4de]">
              诗词
            </h2>
            {poems.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {poems.map((poem) => (
                    <PoemCard key={poem.id} poem={poem} />
                  ))}
                </div>

                {/* Pagination */}
                {total_pages > 1 && (
                  <div className="mt-8 flex justify-center gap-2">
                    {currentPage > 1 && (
                      <Link
                        href={`/search?q=${query}&page=${currentPage - 1}`}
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
                        href={`/search?q=${query}&page=${currentPage + 1}`}
                        className="px-4 py-2 bg-white border border-[#e8e4de] rounded-lg text-[#6b6b6b] hover:border-[#8b4513] hover:text-[#8b4513] transition-colors"
                      >
                        下一页
                      </Link>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-16">
                <p className="text-[#6b6b6b] text-lg">未找到相关诗词</p>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
