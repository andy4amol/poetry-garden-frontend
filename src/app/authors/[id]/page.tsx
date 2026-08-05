import { notFound } from "next/navigation";
import Link from "next/link";
import { BookOpen, Feather, Library } from "lucide-react";
import { getAuthor, getCompactWorks, compactPoemsToPoems, getCompactPopular, POEM_TYPE_NAMES } from "@/lib/api";
import PoemCard from "@/components/PoemCard";
import LocalizedText from "@/components/LocalizedText";

export const runtime = "edge";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    page?: string;
  }>;
}

export default async function AuthorDetailPage({
  params,
  searchParams,
}: PageProps) {
  const { id } = await params;
  const searchParamsResolved = await searchParams;
  const page = parseInt(searchParamsResolved.page || "1", 10);

  let author;
  try {
    author = await getAuthor(id);
  } catch {
    notFound();
  }

  const [poemsResp, popularResp] = await Promise.all([
    getCompactWorks(page, 20, undefined, undefined, undefined, id),
    page === 1 ? getCompactPopular("works", 1, 3, id).catch(() => null) : Promise.resolve(null),
  ]);
  const poemsData = { ...poemsResp, items: compactPoemsToPoems(poemsResp.items) };
  const popularData = popularResp ? { ...popularResp, items: compactPoemsToPoems(popularResp.items) } : null;
  const visibleTypes = Array.from(new Set(poemsData.items.map((poem) => poem.poem_type).filter(Boolean)));
  const representativePoems = popularData?.items || [];

  return (
    <div className="min-h-screen bg-[#faf8f5]">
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

      <div className="bg-white border-b border-[#e8e4de] py-8 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-sm font-semibold tracking-[0.14em] text-[#8b4513] mb-3">AUTHOR</p>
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

      <div className="bg-white border-b border-[#e8e4de] px-4 sm:px-6 py-4">
        <div className="max-w-6xl mx-auto flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/poems?dynasty=${encodeURIComponent(author.dynasty)}`}
              className="inline-flex items-center gap-2 rounded-lg bg-[#faf8f5] px-4 py-2 text-sm text-[#6b6b6b] hover:text-[#8b4513]"
            >
              <Library className="h-4 w-4" />
              <LocalizedText text={author.dynasty} />作品
            </Link>
            {visibleTypes.map((type) => (
              <Link
                key={type}
                href={`/poems?type=${encodeURIComponent(type)}`}
                className="inline-flex items-center gap-2 rounded-lg bg-[#faf8f5] px-4 py-2 text-sm text-[#6b6b6b] hover:text-[#8b4513]"
              >
                <Feather className="h-4 w-4" />
                {POEM_TYPE_NAMES[type] || type}
              </Link>
            ))}
          </div>
          <p className="text-sm text-[#6b6b6b]">共 {poemsData.total} 篇作品</p>
        </div>
      </div>

      <main className="py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          {representativePoems.length > 0 && (
            <section className="mb-10">
              <h2 className="mb-5 flex items-center gap-2 text-2xl font-bold text-[#2d2a26]">
                <Feather className="h-6 w-6 text-[#8b4513]" />
                代表作
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {representativePoems.map((poem) => (
                  <PoemCard key={poem.id} poem={poem} />
                ))}
              </div>
            </section>
          )}

          <h2 className="mb-5 flex items-center gap-2 text-2xl font-bold text-[#2d2a26]">
            <BookOpen className="h-6 w-6 text-[#8b4513]" />
            全部作品
          </h2>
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
                href={`/authors/${id}?page=${page - 1}`}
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
                href={`/authors/${id}?page=${page + 1}`}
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
