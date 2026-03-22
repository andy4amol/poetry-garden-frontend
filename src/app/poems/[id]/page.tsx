'use client';

import { use } from 'react';
import { useState } from 'react';
import { usePreferencesStore, useCollectionStore } from '@/lib/store';
import { Heart, AlignCenter } from 'lucide-react';

interface PoemData {
  id: string;
  title: string;
  title_simplified: string | null;
  dynasty: string;
  author: { id: string; name: string; bio: string | null } | null;
  content: string[];
  content_simplified: string[] | null;
  form_type: string | null;
  tags: string[];
}

const mockPoem: PoemData = {
  id: "1",
  title: "静夜思",
  title_simplified: "静夜思",
  dynasty: "唐",
  author: {
    id: "1",
    name: "李白",
    bio: "李白（701年－762年），字太白，号青莲居士，唐代伟大的浪漫主义诗人。"
  },
  content: [
    "床前明月光",
    "疑是地上霜",
    "举头望明月",
    "低头思故乡"
  ],
  content_simplified: null,
  form_type: "五言绝句",
  tags: ["思乡", "夜景", "月光"]
};

export default function PoemReadingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { charset, fontSize, setCharset } = usePreferencesStore();
  const { collectionIds, addToCollection, removeFromCollection } = useCollectionStore();
  const [showPinyin, setShowPinyin] = useState(false);

  const isCollected = collectionIds.includes(id);
  const displayContent = charset === 'simplified' && mockPoem.content_simplified
    ? mockPoem.content_simplified
    : mockPoem.content;

  const handleCollect = () => {
    if (isCollected) {
      removeFromCollection(id);
    } else {
      addToCollection(id);
    }
  };

  return (
    <div className="min-h-screen bg-ricePaper">
      {/* Reading Controls */}
      <div className="fixed right-4 top-24 z-50 flex flex-col gap-2">
        <button
          onClick={() => setCharset(charset === 'traditional' ? 'simplified' : 'traditional')}
          className="p-3 bg-white ink-border rounded-full hover:border-vermillion transition-colors"
          title="切换简/繁体"
        >
          <span className="text-xs font-bold">{charset === 'traditional' ? '繁' : '简'}</span>
        </button>
        <button
          onClick={() => setShowPinyin(!showPinyin)}
          className="p-3 bg-white ink-border rounded-full hover:border-vermillion transition-colors"
          title="显示/隐藏拼音"
        >
          <AlignCenter className="w-4 h-4" />
        </button>
        <button
          onClick={handleCollect}
          className="p-3 bg-white ink-border rounded-full hover:border-vermillion transition-colors"
          title={isCollected ? "取消收藏" : "收藏"}
        >
          <Heart className={`w-4 h-4 ${isCollected ? 'fill-vermillion text-vermillion' : ''}`} />
        </button>
      </div>

      {/* Main Content */}
      <div className="max-w-2xl mx-auto px-4 py-16">
        <article className="bg-white rounded-xl p-8 md:p-12 ink-border">
          {/* Title */}
          <h1 className="text-4xl font-serif text-center text-vermillion mb-4">
            {mockPoem.title}
          </h1>

          {/* Author & Meta */}
          <div className="text-center mb-12">
            <p className="text-lg text-ink-500">{mockPoem.author?.name}</p>
            <p className="text-sm text-ink-400">{mockPoem.dynasty} · {mockPoem.form_type}</p>
          </div>

          {/* Poem Content */}
          <div className="space-y-6 text-center">
            {displayContent.map((line, idx) => (
              <div key={idx}>
                <p
                  className="text-2xl poetry-text"
                  style={{ fontSize: fontSize }}
                >
                  {line}
                </p>
                {showPinyin && (
                  <p className="text-ink-400 text-sm mt-1">pīnyīn</p>
                )}
              </div>
            ))}
          </div>

          {/* Tags */}
          <div className="flex flex-wrap justify-center gap-2 mt-12 pt-8 border-t border-ink-100">
            {mockPoem.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 text-sm bg-ricePaper-100 text-ink-500 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        </article>

        {/* Author Bio */}
        {mockPoem.author?.bio && (
          <div className="mt-8 bg-white rounded-xl p-6 ink-border">
            <h3 className="text-lg font-serif text-ink-800 mb-2">作者简介</h3>
            <p className="text-ink-600">{mockPoem.author.bio}</p>
          </div>
        )}
      </div>
    </div>
  );
}
