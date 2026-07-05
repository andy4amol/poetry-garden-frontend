import { notFound } from "next/navigation";
import Link from "next/link";
import { getPoem, getInsight, getPoems, Poem } from "@/lib/api";
import PoemDisplay from "@/components/PoemDisplay";
import InsightPanel from "@/components/InsightPanel";
import PoemCard from "@/components/PoemCard";
import LocalizedText from "@/components/LocalizedText";

export const runtime = "edge";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getRelatedProse(authorId: string, currentId: string): Promise<Poem[]> {
  try {
    const data = await getPoems(1, 3, undefined, "prose");
    return data.items.filter((p) => p.id !== currentId).slice(0, 3);
  } catch {
    return [];
  }
}

export default async function ProseDetailPage({ params }: PageProps) {
  const { id } = await params;

  let poem;
  let insight = null;

  try {
    poem = await getPoem(id);
  } catch {
    notFound();
  }

  try {
    insight = await getInsight(id);
  } catch {}

  const relatedProse = await getRelatedProse(poem.author_id, poem.id);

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
            href="/prose"
            className="text-[#6b6b6b] hover:text-[#8b4513] transition-colors"
          >
            浏览古文
          </Link>
        </div>
      </nav>

      <main className="py-6 sm:py-10 md:py-12 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <PoemDisplay poem={poem} />

          <div className="max-w-3xl mx-auto mt-8 sm:mt-12">
            <InsightPanel poemId={poem.id} initialInsight={insight} />
          </div>

          <div className="max-w-3xl mx-auto mt-8 sm:mt-12">
            <Link
              href={`/authors/${poem.author_id}`}
              className="block bg-white rounded-lg p-4 sm:p-6 border border-[#e8e4de] hover:border-[#8b4513] transition-colors"
            >
              <h3 className="text-sm uppercase tracking-wider text-[#8b4513] mb-2">
                作者简介
              </h3>
              <p className="text-lg sm:text-xl font-semibold text-[#2d2a26]">
                <LocalizedText text={typeof poem.author === "string" ? poem.author : ""} />
              </p>
              <p className="text-[#6b6b6b]">
                <LocalizedText text={poem.dynasty} />
              </p>
            </Link>
          </div>

          {relatedProse.length > 0 && (
            <div className="max-w-6xl mx-auto mt-12 sm:mt-16">
              <h3 className="text-xl sm:text-2xl font-bold text-[#2d2a26] mb-6 sm:mb-8 text-center">
                相关古文
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
                {relatedProse.map((item) => (
                  <PoemCard key={item.id} poem={item} />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
