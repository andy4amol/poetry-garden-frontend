import Link from "next/link";
import { getAuthors, getDynasties } from "@/lib/api";
import SearchBar from "@/components/SearchBar";
import LocalizedText from "@/components/LocalizedText";

export const runtime = "edge";
export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{
    page?: string;
    dynasty?: string;
    q?: string;
  }>;
}

export default async function AuthorsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const dynasty = params.dynasty || "";

  const [authors, dynasties] = await Promise.all([
    getAuthors(dynasty ? parseInt(dynasty, 10) : undefined),
    getDynasties(),
  ]);

  const filteredAuthors = params.q
    ? authors.filter((a) =>
        a.name.toLowerCase().includes(params.q!.toLowerCase())
      )
    : authors;

  // Group authors by dynasty
  const authorsByDynasty = filteredAuthors.reduce((acc, author) => {
    if (!acc[author.dynasty]) {
      acc[author.dynasty] = [];
    }
    acc[author.dynasty].push(author);
    return acc;
  }, {} as Record<string, typeof authors>);

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      {/* Header */}
      <div className="bg-white border-b border-[#e8e4de] py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#2d2a26] mb-6 text-center">
            诗人词人
          </h1>
          <div className="max-w-xl mx-auto">
            <SearchBar placeholder="搜索诗人..." />
          </div>
        </div>
      </div>

      {/* Dynasty Filters */}
      <div className="bg-white border-b border-[#e8e4de] px-4 sm:px-6 py-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap gap-2">
            <Link
              href="/authors"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                !dynasty
                  ? "bg-[#8b4513] text-white"
                  : "bg-[#faf8f5] text-[#6b6b6b] hover:bg-[#e8e4de]"
              }`}
            >
              全部
            </Link>
            {dynasties.map((d) => (
              <Link
                key={d.id}
                href={`/authors?dynasty=${d.id}`}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  dynasty === d.id.toString()
                    ? "bg-[#8b4513] text-white"
                    : "bg-[#faf8f5] text-[#6b6b6b] hover:bg-[#e8e4de]"
                }`}
              >
                {d.name_zh}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Authors List */}
      <main className="py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          {filteredAuthors.length > 0 ? (
            <div className="space-y-8">
              {Object.entries(authorsByDynasty).map(([dynasty, dynAuthors]) => (
                <div key={dynasty}>
                  <h2 className="text-2xl font-bold text-[#2d2a26] mb-4 pb-2 border-b border-[#e8e4de]">
                    <LocalizedText text={dynasty} />
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {dynAuthors.map((author) => (
                      <Link
                        key={author.id}
                        href={`/authors/${author.id}`}
                        className="bg-white rounded-lg p-4 border border-[#e8e4de] hover:border-[#8b4513] hover:shadow-md transition-all"
                      >
                        <h3 className="font-semibold text-[#2d2a26] truncate">
                          <LocalizedText text={author.name} />
                        </h3>
                        <p className="text-sm text-[#6b6b6b] truncate">
                          <LocalizedText text={author.dynasty} />
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-[#6b6b6b] text-lg">暂无诗人</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
