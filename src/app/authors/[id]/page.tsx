import { notFound } from "next/navigation";
import Link from "next/link";
import { getAuthor, getAuthorPoems, getPoems, Poem } from "@/lib/api";
import PoemCard from "@/components/PoemCard";
import LocalizedText from "@/components/LocalizedText";

export const runtime = "edge";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    tab?: string;
    page?: string;
  }>;
}

async function getAllPoemTypes(authorId: string): Promise<{
  shi: Poem[];
  ci: Poem[];
  prose: Poem[];
}> {
  const [shiData, ciData, proseData] = await Promise.all([
    getPoems(1, 10, undefined, "shi"),
    getPoems(1, 10, undefined, "ci"),
    getPoems(1, 10, undefined, "prose"),
  ]);

  return {
    shi: shiData.items,
    ci: ciData.items,
    prose: proseData.items,
  };
}

export default async function AuthorDetailPage({
  params,
  searchParams,
}: PageProps) {
  const { id } = await params;
  const searchParamsResolved = await searchParams;
  const tab = searchParamsResolved.tab || "shi";
  const page = parseInt(searchParamsResolved.page || "1", 10);

  let author;
  try {
    author = await getAuthor(id);
  } catch {
    notFound();
  }

  // For now, get poems - in a real app we'd filter by author_id
  const poemsData = await getAuthorPoems(id, page, 20);

  // Get sample poems of different types
  const poemTypes = await getAllPoemTypes(id);

  const tabs = [
    { id: "shi", label: "诗", count: poemTypes.shi.length },
    { id: "ci", label: "词", count: poemTypes.ci.length },
    { id: "prose", label: "文", count: poemTypes.prose.length },
  ];

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      {/* Navigation */}
      <nav className="py-4 sm:py-6 px-4 sm:px-6 bg-white border-b border-[#e8e4de]">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="text-[#8b4513] hover:text-[#6d3610] transition-colors font-medium"
          >
            ← 返回首页
          </Link>
          <Link
            href="/authors"
            className="text-[#6b6b6b] hover:text-[#8b4513] transition-colors"
          >
            浏览诗人
          </Link>
        </div>
      </nav>

      {/* Author Header */}
      <div className="bg-white border-b border-[#e8e4de] py-8 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#2d2a26] mb-2">
            <LocalizedText text={author.name} />
          </h1>
          <p className="text-lg text-[#6b6b6b]">
            <LocalizedText text={author.dynasty} />
          </p>
          {author.description && (
            <p className="mt-4 text-[#6b6b6b] max-w-2xl mx-auto">
              <LocalizedText text={author.description} />
            </p>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-[#e8e4de] px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex gap-1 overflow-x-auto">
            {tabs.map((t) => (
              <Link
                key={t.id}
                href={`/authors/${id}?tab=${t.id}`}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  tab === t.id
                    ? "border-[#8b4513] text-[#8b4513]"
                    : "border-transparent text-[#6b6b6b] hover:text-[#8b4513]"
                }`}
              >
                {t.label}
                <span className="ml-2 text-xs">({t.count})</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Poems Grid */}
      <main className="py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          {poemsData.items.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {poemsData.items.map((poem) => (
                <PoemCard key={poem.id} poem={poem} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-[#6b6b6b] text-lg">暂无作品</p>
            </div>
          )}
        </div>
      </main>

      {/* Pagination */}
      {poemsData.total_pages > 1 && (
        <div className="py-8 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto flex justify-center gap-2">
            {page > 1 && (
              <Link
                href={`/authors/${id}?tab=${tab}&page=${page - 1}`}
                className="px-4 py-2 bg-white border border-[#e8e4de] rounded-lg text-[#6b6b6b] hover:border-[#8b4513] hover:text-[#8b4513] transition-colors"
              >
                上一页
              </Link>
            )}
            <span className="px-4 py-2 text-[#6b6b6b]">
              {page} / {poemsData.total_pages}
            </span>
            {page < poemsData.total_pages && (
              <Link
                href={`/authors/${id}?tab=${tab}&page=${page + 1}`}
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
