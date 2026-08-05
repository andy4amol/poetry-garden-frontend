"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Cloud, Clock, Heart, LogIn } from "lucide-react";
import { useCollectionStore, useAuthStore } from "@/lib/store";
import { getCompactWorksByIds, compactPoemsToPoems } from "@/lib/api";
import { Poem } from "@/lib/api";

export default function CollectionsPage() {
  const { collectionIds, readingHistory, clearHistory, removeFromCollection } =
    useCollectionStore();
  const { isAuthenticated } = useAuthStore();
  const [collectionPoems, setCollectionPoems] = useState<Poem[]>([]);
  const [historyPoems, setHistoryPoems] = useState<Poem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"collections" | "history">(
    "collections"
  );

  useEffect(() => {
    async function fetchPoems() {
      setLoading(true);
      try {
        const [collectionsResp, historyResp] = await Promise.all([
          collectionIds.length ? getCompactWorksByIds(collectionIds) : Promise.resolve(null),
          readingHistory.length ? getCompactWorksByIds(readingHistory.slice(0, 32)) : Promise.resolve(null),
        ]);
        setCollectionPoems(collectionsResp ? compactPoemsToPoems(collectionsResp.items) : []);
        setHistoryPoems(historyResp ? compactPoemsToPoems(historyResp.items) : []);
      } catch (error) {
        console.error("Failed to fetch poems:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchPoems();
  }, [collectionIds, readingHistory]);

  const handleRemove = (poemId: string) => {
    removeFromCollection(poemId);
  };

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      {/* Header */}
      <div className="bg-white border-b border-[#e8e4de] py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <p className="text-sm font-semibold tracking-[0.14em] text-[#8b4513] mb-3 text-center">MY GARDEN</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#2d2a26] mb-2 text-center">
            我的阅读
          </h1>
          <p className="text-[#6b6b6b] text-center">
            收藏、阅读历史和偏好会先保存在这台设备上
          </p>
        </div>
      </div>

      {!isAuthenticated && (
        <div className="bg-[#f5f0e8] border-b border-[#e8e4de] px-4 sm:px-6 py-4">
          <div className="max-w-6xl mx-auto flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3 text-[#6b6b6b]">
              <Cloud className="mt-1 h-5 w-5 text-[#8b4513]" />
              <div>
                <p className="font-semibold text-[#2d2a26]">同步收藏与偏好</p>
                <p className="text-sm">未登录也可以完整阅读；登录后可逐步支持跨设备同步。</p>
              </div>
            </div>
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#8b4513] px-4 py-2 text-sm font-medium text-white hover:bg-[#6d3610]"
            >
              <LogIn className="h-4 w-4" />
              登录同步
            </Link>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white border-b border-[#e8e4de] px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex gap-1">
            <button
              onClick={() => setActiveTab("collections")}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "collections"
                  ? "border-[#8b4513] text-[#8b4513]"
                  : "border-transparent text-[#6b6b6b] hover:text-[#8b4513]"
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Heart className="h-4 w-4" />
                收藏 ({collectionIds.length})
              </span>
            </button>
            <button
              onClick={() => setActiveTab("history")}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "history"
                  ? "border-[#8b4513] text-[#8b4513]"
                  : "border-transparent text-[#6b6b6b] hover:text-[#8b4513]"
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Clock className="h-4 w-4" />
                阅读历史 ({readingHistory.length})
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          {loading ? (
            <div className="text-center py-16">
              <p className="text-[#6b6b6b]">加载中...</p>
            </div>
          ) : activeTab === "collections" ? (
            collectionPoems.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {collectionPoems.map((poem) => (
                  <div
                    key={poem.id}
                    className="bg-white rounded-lg p-6 border border-[#e8e4de] hover:border-[#8b4513] transition-colors"
                  >
                    <Link href={`/poems/${poem.id}`}>
                      <h3 className="font-bold text-[#2d2a26] text-lg mb-1 hover:text-[#8b4513]">
                        {poem.title}
                      </h3>
                    </Link>
                    <p className="text-[#6b6b6b] text-sm mb-3">
                      {poem.author} · {poem.dynasty}
                    </p>
                    <button
                      onClick={() => handleRemove(poem.id)}
                      className="text-sm text-[#6b6b6b] hover:text-red-500 transition-colors"
                    >
                      取消收藏
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <p className="text-[#6b6b6b] text-lg mb-4">暂无收藏</p>
                <Link
                  href="/poems"
                  className="text-[#8b4513] hover:underline"
                >
                  去浏览诗词 →
                </Link>
              </div>
            )
          ) : historyPoems.length > 0 ? (
            <div>
              <div className="flex justify-end mb-4">
                <button
                  onClick={clearHistory}
                  className="text-sm text-[#6b6b6b] hover:text-red-500 transition-colors"
                >
                  清空历史
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {historyPoems.map((poem) => (
                  <Link
                    key={poem.id}
                    href={`/poems/${poem.id}`}
                    className="bg-white rounded-lg p-6 border border-[#e8e4de] hover:border-[#8b4513] transition-colors"
                  >
                    <h3 className="font-bold text-[#2d2a26] text-lg mb-1">
                      {poem.title}
                    </h3>
                    <p className="text-[#6b6b6b] text-sm">
                      {poem.author} · {poem.dynasty}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-[#6b6b6b] text-lg mb-4">暂无阅读历史</p>
              <Link
                href="/poems"
                className="text-[#8b4513] hover:underline"
              >
                去浏览诗词 →
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
