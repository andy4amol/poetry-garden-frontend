"use client";

import { useState, useEffect } from "react";
import { getClassicalTexts, Poem } from "@/lib/api";
import ClassicalCard from "@/components/ClassicalCard";
import { useLanguage } from "@/contexts/LanguageContext";

interface GroupedTexts {
  [section: string]: Poem[];
}

export default function ClassicalPage() {
  const [texts, setTexts] = useState<Poem[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [expandedChapter, setExpandedChapter] = useState<string | null>(null);
  const [selectedPoem, setSelectedPoem] = useState<Poem | null>(null);
  const { language } = useLanguage();

  useEffect(() => {
    async function fetchTexts() {
      try {
        const data = await getClassicalTexts();
        setTexts(data);
      } catch (error) {
        console.error("Failed to fetch classical texts:", error);
        setTexts([]);
      } finally {
        setLoading(false);
      }
    }
    fetchTexts();
  }, []);

  // Group poems by section (work title)
  const groupedTexts: GroupedTexts = texts.reduce((acc, poem) => {
    const section = poem.section || poem.title || "Unknown";
    if (!acc[section]) {
      acc[section] = [];
    }
    acc[section].push(poem);
    return acc;
  }, {} as GroupedTexts);

  const handleSectionClick = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
    setExpandedChapter(null);
    setSelectedPoem(null);
  };

  const handleChapterClick = (poem: Poem) => {
    setExpandedChapter(expandedChapter === poem.id ? null : poem.id);
    setSelectedPoem(selectedPoem?.id === poem.id ? null : poem);
  };

  const handleParagraphClick = (poem: Poem) => {
    setSelectedPoem(selectedPoem?.id === poem.id ? null : poem);
  };

  // Parse content into paragraphs (split by double newlines or single newlines)
  const parseParagraphs = (content: string | string[]): string[] => {
    const text = Array.isArray(content) ? content.join("\n") : content;
    return text
      .split(/\n\n+|\n/)
      .map((p) => p.trim())
      .filter((p) => p.length > 0);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex items-center justify-center">
        <div className="text-[#6b6b6b] animate-pulse">加载中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      {/* Header */}
      <header className="py-16 px-6 bg-white border-b border-[#e8e4de]">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl font-bold text-[#2d2a26] mb-4">
            四书五经
          </h1>
          <p className="text-[#6b6b6b] text-lg">
            {language === "traditional" ? "傳統經典閱讀" : "传统经典阅读"}
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="py-12 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          {Object.keys(groupedTexts).length === 0 ? (
            <div className="text-center py-20">
              <p className="text-[#6b6b6b] text-lg">暂无经典文献</p>
              <p className="text-[#9ca3af] mt-2">经典文献即将上线</p>
            </div>
          ) : (
            <div className="space-y-6">
              {Object.entries(groupedTexts).map(([section, poems]) => (
                <div key={section} className="bg-white rounded-lg border border-[#e8e4de] overflow-hidden">
                  {/* Section Header */}
                  <button
                    onClick={() => handleSectionClick(section)}
                    className="w-full px-6 py-4 flex items-center justify-between bg-[#faf8f5] hover:bg-[#f5f0e8] transition-colors"
                  >
                    <h2 className="text-xl font-bold text-[#2d2a26]">{section}</h2>
                    <svg
                      className={`w-6 h-6 text-[#6b6b6b] transition-transform duration-300 ${
                        expandedSection === section ? "rotate-180" : ""
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </button>

                  {/* Expanded Content */}
                  {expandedSection === section && (
                    <div className="border-t border-[#e8e4de]">
                      {/* Chapter List */}
                      <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {poems.map((poem) => (
                          <ClassicalCard
                            key={poem.id}
                            poem={poem}
                            onClick={() => handleChapterClick(poem)}
                            isExpanded={expandedChapter === poem.id}
                          />
                        ))}
                      </div>

                      {/* Selected Chapter Content */}
                      {selectedPoem && (
                        <div className="border-t border-[#e8e4de] p-6 bg-white">
                          <div className="mb-4 pb-4 border-b border-[#e8e4de]">
                            <h3 className="text-2xl font-bold text-[#2d2a26]">
                              {selectedPoem.title}
                            </h3>
                            {selectedPoem.chapter && (
                              <p className="text-[#6b6b6b] mt-1">
                                {selectedPoem.chapter}
                              </p>
                            )}
                            <p className="text-sm text-[#9ca3af] mt-2">
                              {selectedPoem.author || "佚名"}
                            </p>
                          </div>

                          {/* Paragraphs */}
                          <div className="space-y-6">
                            {parseParagraphs(selectedPoem.content).map(
                              (paragraph, index) => (
                                <p
                                  key={index}
                                  className="text-lg leading-relaxed text-[#2d2a26] indent-8"
                                >
                                  {paragraph}
                                </p>
                              )
                            )}
                          </div>

                          {/* Translation/Annotation if available */}
                          {selectedPoem.translation && (
                            <div className="mt-8 pt-6 border-t border-[#e8e4de]">
                              <h4 className="text-sm uppercase tracking-wider text-[#8b4513] mb-3">
                                译文
                              </h4>
                              <p className="text-[#6b6b6b] leading-relaxed">
                                {selectedPoem.translation}
                              </p>
                            </div>
                          )}

                          {selectedPoem.annotation && (
                            <div className="mt-6 pt-6 border-t border-[#e8e4de]">
                              <h4 className="text-sm uppercase tracking-wider text-[#8b4513] mb-3">
                                注释
                              </h4>
                              <p className="text-[#6b6b6b] leading-relaxed">
                                {selectedPoem.annotation}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
