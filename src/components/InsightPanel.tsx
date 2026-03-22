"use client";

import { useState } from "react";
import { Insight, generateInsight } from "@/lib/api";

interface InsightPanelProps {
  poemId: string;
  initialInsight?: Insight | null;
}

export default function InsightPanel({ poemId, initialInsight }: InsightPanelProps) {
  const [insight, setInsight] = useState<Insight | null>(initialInsight || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const newInsight = await generateInsight(poemId);
      setInsight(newInsight);
    } catch (err) {
      setError("Failed to generate insight. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!insight) {
    return (
      <div className="bg-white rounded-lg p-8 border border-[#e8e4de]">
        <h3 className="text-xl font-semibold text-[#2d2a26] mb-4">
          诗词赏析
        </h3>
        <p className="text-[#6b6b6b] mb-6">
          探索诗词的深层含义、历史背景和主题分析，由AI驱动。
        </p>
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="px-6 py-3 bg-[#8b4513] text-white rounded-lg hover:bg-[#6d3610] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "生成中..." : "生成赏析"}
        </button>
        {error && (
          <p className="mt-4 text-red-600 text-sm">{error}</p>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg p-8 border border-[#e8e4de] animate-fade-in">
      <h3 className="text-xl font-semibold text-[#2d2a26] mb-6">
        诗词赏析
      </h3>

      <div className="space-y-6">
        <div>
          <h4 className="text-sm uppercase tracking-wider text-[#8b4513] mb-3">
            译文
          </h4>
          <p className="text-[#6b6b6b] leading-relaxed">
            {insight.translation}
          </p>
        </div>

        <div>
          <h4 className="text-sm uppercase tracking-wider text-[#8b4513] mb-3">
            历史背景
          </h4>
          <p className="text-[#6b6b6b] leading-relaxed">
            {insight.context}
          </p>
        </div>

        {insight.themes && insight.themes.length > 0 && (
          <div>
            <h4 className="text-sm uppercase tracking-wider text-[#8b4513] mb-3">
              主题
            </h4>
            <div className="flex flex-wrap gap-2">
              {insight.themes.map((theme, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-[#faf8f5] text-[#6b6b6b] rounded-full text-sm"
                >
                  {theme}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
