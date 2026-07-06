import { notFound } from "next/navigation";
import { getAuthorPopularPoems, getWork, workToPoem } from "@/lib/api";
import PoemReadingClient from "@/components/PoemReadingClient";

export const runtime = "edge";

interface PageProps {
  params: Promise<{ id: string }>;
}

function normalizeList(value: unknown): string[] {
  if (!value) return [];
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed.map(String);
    } catch {
      return value.split(/\r?\n/).filter(Boolean);
    }
  }
  return [];
}

export default async function PoemReadingPage({ params }: PageProps) {
  const { id } = await params;

  try {
    const work = await getWork(id);
    const poem = workToPoem(work);
    const author = {
      id: poem.author_id,
      name: poem.author,
      bio: work.author_description_simplified || work.author_description_traditional || null,
    };
    const relatedData = poem.author_id ? await getAuthorPopularPoems(poem.author_id, 1, 6).catch(() => null) : null;
    const relatedPoems = (relatedData?.items || [])
      .filter((item) => item.id !== poem.id)
      .slice(0, 3)
      .map((item) => ({
        id: item.id,
        title: item.title,
        title_simplified: item.title_simplified,
        author: item.author,
        dynasty: item.dynasty,
      }));

    return (
      <PoemReadingClient
        poem={{
          ...poem,
          author,
          content: normalizeList(poem.content),
          content_simplified: normalizeList((poem as { content_simplified?: unknown }).content_simplified),
          form_type: (poem as { form_type?: string | null }).form_type || null,
          tags: normalizeList((poem as { tags?: unknown }).tags),
        }}
        relatedPoems={relatedPoems}
      />
    );
  } catch {
    notFound();
  }
}
