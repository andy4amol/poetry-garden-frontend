import Link from "next/link";
import { BookOpen, Feather, Library, Sparkles, UserRound } from "lucide-react";
import { getCompactPopular, compactPoemsToPoems } from "@/lib/api";
import SearchBar from "@/components/SearchBar";
import FeaturedPoemCard from "@/components/FeaturedPoemCard";
import HomePersonalShelf from "@/components/HomePersonalShelf";
import PoemCard from "@/components/PoemCard";

export const runtime = "edge";
export const revalidate = 3600;

const dynastyHighlights = [
  { id: "唐", name: "Tang", name_zh: "唐代", period: "618-907" },
  { id: "宋", name: "Song", name_zh: "宋代", period: "960-1279" },
  { id: "元", name: "Yuan", name_zh: "元代", period: "1271-1368" },
  { id: "明", name: "Ming", name_zh: "明代", period: "1368-1644" },
  { id: "清", name: "Qing", name_zh: "清代", period: "1644-1912" },
];

const primaryEntrances = [
  { href: "/discover", title: "随心发现", desc: "按朝代、体裁和关键词慢慢找。", icon: Sparkles },
  { href: "/poems?type=shi", title: "读诗", desc: "唐诗、古体、近体，一处浏览。", icon: Feather },
  { href: "/poems?type=ci", title: "读词", desc: "从词牌与作者进入宋词世界。", icon: BookOpen },
  { href: "/classical", title: "读典籍", desc: "四书五经、蒙学与古文选本。", icon: Library },
];

const quickTopics = [
  { label: "春", href: "/search?q=%E6%98%A5" },
  { label: "月", href: "/search?q=%E6%9C%88" },
  { label: "山水", href: "/search?q=%E5%B1%B1%E6%B0%B4" },
  { label: "思乡", href: "/search?q=%E6%80%9D%E4%B9%A1" },
  { label: "李白", href: "/search?q=%E6%9D%8E%E7%99%BD" },
];

async function getHomePopular() {
  // Randomize which slice of the popular catalog we read. The catalog
  // stores the top ~200 popular poems and the backend's /popular
  // endpoint accepts a `?shuffle=<int>` parameter that deterministically
  // offsets the window. By using a per-render random integer the home
  // page shows a different top-6 every refresh, while still serving
  // a cacheable result (each unique seed caches independently for
  // s-maxage=300).
  const seed = Math.floor(Math.random() * 1_000_000);
  const opts = { shuffle: String(seed) };
  try {
    const [intro, poetry, ci] = await Promise.all([
      getCompactPopular("intro", 1, 6, opts),
      getCompactPopular("poetry", 1, 6, opts),
      getCompactPopular("ci", 1, 6, opts),
    ]);
    return {
      intro: compactPoemsToPoems(intro.items),
      poetry: compactPoemsToPoems(poetry.items),
      ci: compactPoemsToPoems(ci.items),
    };
  } catch {
    return { intro: [], poetry: [], ci: [] };
  }
}

export default async function Home() {
  const popular = await getHomePopular();
  const featuredPoem = popular.intro[0] || popular.poetry[0] || popular.ci[0] || null;

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      <section className="px-4 sm:px-6 py-12 md:py-16 bg-white border-b border-[#e8e4de]">
        <div className="max-w-6xl mx-auto grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold tracking-[0.18em] text-[#8b4513] mb-4">
              CHINESE POETRY GARDEN
            </p>
            <h1 className="text-4xl md:text-6xl font-bold leading-tight text-[#2d2a26]">
              找一首诗，
              <span className="block">安静读完。</span>
            </h1>
            <p className="mt-6 text-lg text-[#6b6b6b] max-w-2xl">
              从搜索、推荐、朝代和典籍进入，把诗词花园用成一个日常阅读空间。
            </p>
            <div className="mt-8">
              <SearchBar placeholder="搜索诗词、作者、典籍..." />
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {quickTopics.map((topic) => (
                <Link
                  key={topic.label}
                  href={topic.href}
                  className="rounded-full border border-[#e8e4de] bg-[#faf8f5] px-4 py-2 text-sm text-[#6b6b6b] hover:border-[#8b4513] hover:text-[#8b4513]"
                >
                  {topic.label}
                </Link>
              ))}
            </div>
          </div>

          {featuredPoem ? (
            <div>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold tracking-[0.14em] text-[#8b4513]">TODAY</p>
                  <h2 className="text-2xl font-bold text-[#2d2a26]">今日推荐</h2>
                </div>
                <Link href="/discover#popular" className="text-sm text-[#8b4513] hover:text-[#6d3610]">
                  看热门
                </Link>
              </div>
              <FeaturedPoemCard poem={featuredPoem} />
            </div>
          ) : (
            <div className="rounded-lg border border-[#e8e4de] bg-[#faf8f5] p-8 text-[#6b6b6b]">
              今日推荐暂时不可用，可以先从搜索或分类开始。
            </div>
          )}
        </div>
      </section>

      <HomePersonalShelf />

      {(popular.poetry.length > 0 || popular.ci.length > 0 || popular.intro.length > 1) && (
        <section id="popular" className="py-14 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="mb-8">
              <p className="text-sm font-semibold tracking-[0.14em] text-[#8b4513]">POPULAR</p>
              <h2 className="text-3xl font-bold text-[#2d2a26]">热度推荐</h2>
              <p className="mt-2 text-[#6b6b6b]">根据搜索引擎热度整理，先读更容易遇见的经典。</p>
            </div>

            <div className="grid gap-8 lg:grid-cols-3">
              {[
                { title: "入门必读", href: "/discover?kind=intro", items: popular.intro.slice(1, 4) },
                { title: "热门诗词", href: "/poems?type=shi", items: popular.poetry.slice(0, 3) },
                { title: "热门宋词", href: "/poems?type=ci", items: popular.ci.slice(0, 3) },
              ].map((section) => (
                <div key={section.title}>
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <h3 className="text-xl font-bold text-[#2d2a26]">{section.title}</h3>
                    <Link href={section.href} className="text-sm text-[#8b4513] hover:text-[#6d3610]">
                      更多
                    </Link>
                  </div>
                  <div className="grid gap-3">
                    {section.items.map((poem) => (
                      <PoemCard key={poem.id} poem={poem} compact />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-14 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold tracking-[0.14em] text-[#8b4513]">START</p>
              <h2 className="text-3xl font-bold text-[#2d2a26]">从哪里开始读</h2>
            </div>
            <Link href="/collections" className="inline-flex items-center gap-2 text-sm text-[#8b4513] hover:text-[#6d3610]">
              <UserRound className="h-4 w-4" />
              我的收藏与历史
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {primaryEntrances.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-lg border border-[#e8e4de] bg-white p-5 hover:border-[#8b4513] hover:shadow-md"
              >
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-lg bg-[#faf8f5] text-[#8b4513]">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-bold text-[#2d2a26] group-hover:text-[#8b4513]">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#6b6b6b]">{item.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 px-4 sm:px-6 bg-white border-y border-[#e8e4de]">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <p className="text-sm font-semibold tracking-[0.14em] text-[#8b4513]">DYNASTY</p>
            <h2 className="text-3xl font-bold text-[#2d2a26]">按朝代进入</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {dynastyHighlights.map((dynasty) => (
              <Link
                key={dynasty.id}
                href={`/poems?dynasty=${encodeURIComponent(dynasty.id)}`}
                className="block rounded-lg border border-[#e8e4de] bg-[#faf8f5] p-5 hover:border-[#8b4513] hover:bg-white hover:shadow-sm"
              >
                <h3 className="text-2xl font-bold text-[#2d2a26] mb-1">{dynasty.name_zh}</h3>
                <p className="text-[#6b6b6b] text-sm mb-2">{dynasty.name}</p>
                <p className="text-xs text-[#8b4513]">{dynasty.period}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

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
