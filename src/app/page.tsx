import Link from "next/link";
import { getRandomPoem } from "@/lib/api";
import SearchBar from "@/components/SearchBar";

export const revalidate = 3600;

const dynastyHighlights = [
  { id: "tang", name: "Tang", name_zh: "唐代", color: "from-amber-100 to-orange-50", period: "618-907" },
  { id: "song", name: "Song", name_zh: "宋代", color: "from-green-100 to-emerald-50", period: "960-1279" },
  { id: "yuan", name: "Yuan", name_zh: "元代", color: "from-blue-100 to-cyan-50", period: "1271-1368" },
  { id: "ming", name: "Ming", name_zh: "明代", color: "from-red-100 to-rose-50", period: "1368-1644" },
  { id: "qing", name: "Qing", name_zh: "清代", color: "from-purple-100 to-violet-50", period: "1644-1912" },
];

async function getFeaturedPoem() {
  try {
    const poem = await getRandomPoem();
    return poem;
  } catch {
    return null;
  }
}

export default async function Home() {
  const featuredPoem = await getFeaturedPoem();

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      {/* Hero Section */}
      <section className="relative py-24 px-6 overflow-hidden">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl font-bold text-[#2d2a26] mb-6 animate-fade-in">
            古诗词
          </h1>
          <p className="text-xl md:text-2xl text-[#6b6b6b] mb-12 animate-fade-in stagger-1">
            中华诗词全集
          </p>
          <div className="animate-fade-in stagger-2">
            <SearchBar placeholder="搜索诗词..." />
          </div>
        </div>
      </section>

      {/* Featured Poem Section */}
      {featuredPoem && (
        <section className="py-16 px-6 bg-white border-y border-[#e8e4de]">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <span className="text-sm uppercase tracking-widest text-[#8b4513]">
                精选诗词
              </span>
              <h2 className="text-3xl font-bold text-[#2d2a26] mt-2">
                今日推荐
              </h2>
            </div>

            <Link href={`/poems/${featuredPoem.id}`} className="block group">
              <article className="bg-[#faf8f5] rounded-xl p-8 md:p-12 hover:shadow-lg transition-all duration-300 border border-[#e8e4de]">
                <header className="text-center mb-8">
                  <h3 className="text-3xl font-bold text-[#2d2a26] mb-3 group-hover:text-[#8b4513] transition-colors">
                    {featuredPoem.title}
                  </h3>
                  <p className="text-[#6b6b6b]">
                    {featuredPoem.author} · {featuredPoem.dynasty}
                  </p>
                </header>

                <div className="poem-text text-center text-[#2d2a26] max-w-2xl mx-auto">
                  {featuredPoem.content
                    ? (Array.isArray(featuredPoem.content)
                        ? featuredPoem.content.slice(0, 4).join("\n")
                        : featuredPoem.content.split("\n").slice(0, 4).join("\n"))
                    : "暂无内容"
                  }
                </div>

                <div className="text-center mt-8">
                  <span className="inline-block px-6 py-2 border border-[#8b4513] text-[#8b4513] rounded-full hover:bg-[#8b4513] hover:text-white transition-colors">
                    阅读全文 →
                  </span>
                </div>
              </article>
            </Link>
          </div>
        </section>
      )}

      {/* Dynasty Highlights */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-sm uppercase tracking-widest text-[#8b4513]">
              探索
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-[#2d2a26] mt-2">
              历代诗词
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {dynastyHighlights.map((dynasty, index) => (
              <Link
                key={dynasty.id}
                href={`/discover?dynasty=${dynasty.id}`}
                className={`block animate-fade-in stagger-${index + 1}`}
              >
                <div
                  className={`rounded-xl p-6 h-full bg-gradient-to-br ${dynasty.color} border border-[#e8e4de] hover:shadow-lg hover:scale-105 transition-all duration-300`}
                >
                  <h3 className="text-2xl font-bold text-[#2d2a26] mb-1">
                    {dynasty.name_zh}
                  </h3>
                  <p className="text-[#6b6b6b] text-sm mb-2">
                    {dynasty.name}
                  </p>
                  <p className="text-xs text-[#8b4513]">
                    {dynasty.period}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 bg-[#2d2a26] text-white">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-lg mb-4">古诗词 · Chinese Poetry</p>
          <p className="text-white/60 text-sm">
            传承中华古典文学之美
          </p>
        </div>
      </footer>
    </div>
  );
}
