"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { BookNode, ContentCollection, getBookNode, getCollection } from "@/lib/api";
import { useLanguage } from "@/contexts/LanguageContext";

export const runtime = "edge";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ClassicalDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const searchParams = useSearchParams();
  const requestedNodeId = searchParams.get("node");
  const [collection, setCollection] = useState<(ContentCollection & { root_nodes: BookNode[] }) | null>(null);
  const [selectedNode, setSelectedNode] = useState<BookNode | null>(null);
  const [loading, setLoading] = useState(true);
  const [nodeLoading, setNodeLoading] = useState(false);
  const { language, convertText } = useLanguage();

  useEffect(() => {
    getCollection(id)
      .then((data) => {
        setCollection(data);
        const nodeId = requestedNodeId || data.root_nodes?.[0]?.id;
        if (nodeId) {
          setNodeLoading(true);
          getBookNode(nodeId)
            .then(setSelectedNode)
            .finally(() => setNodeLoading(false));
        }
      })
      .finally(() => setLoading(false));
  }, [id, requestedNodeId]);

  const text = (traditional?: string | null, simplified?: string | null) =>
    language === "traditional" ? traditional || simplified || "" : simplified || traditional || "";

  const handleSelectNode = async (nodeId: string) => {
    setNodeLoading(true);
    try {
      setSelectedNode(await getBookNode(nodeId));
    } finally {
      setNodeLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex items-center justify-center text-[#6b6b6b]">
        {convertText("加载中...")}
      </div>
    );
  }

  if (!collection) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex items-center justify-center text-[#6b6b6b]">
        {convertText("未找到典籍")}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      <header className="bg-white border-b border-[#e8e4de] px-4 sm:px-6 py-5">
        <div className="max-w-7xl mx-auto">
          <Link href="/classical" className="inline-flex items-center gap-1 text-sm text-[#8b4513] mb-4">
            <ChevronLeft className="w-4 h-4" />
            {convertText("返回典籍")}
          </Link>
          <h1 className="text-3xl font-bold text-[#2d2a26]">
            {text(collection.title_traditional, collection.title_simplified)}
          </h1>
          {text(collection.description_traditional, collection.description_simplified) && (
            <p className="text-[#6b6b6b] mt-2 max-w-3xl">
              {text(collection.description_traditional, collection.description_simplified)}
            </p>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
        <aside className="bg-white border border-[#e8e4de] rounded-lg overflow-hidden h-fit">
          <div className="px-4 py-3 border-b border-[#e8e4de] font-semibold text-[#2d2a26]">
            {convertText("目录")}
          </div>
          <div className="max-h-[70vh] overflow-auto">
            {collection.root_nodes.map((node) => (
              <button
                key={node.id}
                onClick={() => handleSelectNode(node.id)}
                className={`w-full px-4 py-3 text-left flex items-center justify-between gap-3 border-b border-[#f1ede6] hover:bg-[#faf8f5] ${
                  selectedNode?.id === node.id ? "bg-[#faf8f5] text-[#8b4513]" : "text-[#2d2a26]"
                }`}
              >
                <span className="truncate">{text(node.title_traditional, node.title_simplified)}</span>
                <ChevronRight className="w-4 h-4 flex-shrink-0" />
              </button>
            ))}
          </div>
        </aside>

        <article className="bg-white border border-[#e8e4de] rounded-lg p-5 sm:p-8">
          {nodeLoading || !selectedNode ? (
            <div className="text-[#6b6b6b]">{convertText("加载章节...")}</div>
          ) : (
            <>
              <h2 className="text-2xl font-bold text-[#2d2a26] mb-6">
                {text(selectedNode.title_traditional, selectedNode.title_simplified)}
              </h2>

              {selectedNode.children && selectedNode.children.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
                  {selectedNode.children.map((child) => (
                    <button
                      key={child.id}
                      onClick={() => handleSelectNode(child.id)}
                      className="text-left px-4 py-3 border border-[#e8e4de] rounded-lg hover:border-[#8b4513] hover:text-[#8b4513]"
                    >
                      {text(child.title_traditional, child.title_simplified)}
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-5">
                {(selectedNode.paragraphs || []).map((paragraph) => (
                  <p key={paragraph.id} className="text-lg leading-loose text-[#2d2a26] indent-8">
                    {text(paragraph.text_traditional, paragraph.text_simplified)}
                  </p>
                ))}
              </div>
            </>
          )}
        </article>
      </main>
    </div>
  );
}
