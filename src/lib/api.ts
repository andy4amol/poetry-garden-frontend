const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://poetry-garden-api.luyanzhou2023.workers.dev';

const DYNASTY_ALIASES: Record<string, string> = {
  tang: "唐",
  song: "宋",
  yuan: "元",
  ming: "明",
  qing: "清",
};

function normalizeDynasty(value?: string) {
  if (!value) return undefined;
  return DYNASTY_ALIASES[value] || value;
}

export const POEM_TYPE_NAMES: Record<string, string> = {
  shi: "诗", ci: "词", qu: "曲",
  shijing: "诗经", chuci: "楚辞",
  lunyu: "论语", mengxue: "蒙学",
  essay: "散文", classical: "经典",
};

export interface Poem {
  id: string;
  title: string;
  title_simplified?: string | null;
  content: string | string[];
  content_simplified?: string | string[] | null;
  author: string;
  author_id: string;
  dynasty: string;
  poem_type: string;
  form_type?: string | null;
  tags?: string[] | string | null;
  translation?: string;
  annotation?: string;
  section?: string;
  chapter?: string;
  popularity_score?: number;
  rank_metrics?: RankMetrics | null;
}

export interface RankMetrics {
  baidu?: number;
  so360?: number;
  google?: number;
  bing?: number;
  bing_en?: number;
}

export interface Author {
  id: string;
  name: string;
  dynasty: string;
  description?: string;
}

export interface Dynasty {
  id: number;
  name: string;
  name_zh: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface ContentCollection {
  id: string;
  slug: string;
  title_traditional: string;
  title_simplified: string;
  type: string;
  dynasty?: string | null;
  description_traditional?: string | null;
  description_simplified?: string | null;
  source_path?: string | null;
  sort_order: number;
  item_count: number;
}

export interface BookNode {
  id: string;
  collection_id: string;
  parent_id?: string | null;
  node_type: string;
  title_traditional: string;
  title_simplified: string;
  author_name_traditional?: string | null;
  author_name_simplified?: string | null;
  order_index: number;
  paragraph_count: number;
  children?: BookNode[];
  paragraphs?: TextParagraph[];
}

export interface TextParagraph {
  id: string;
  work_id?: string | null;
  node_id?: string | null;
  order_index: number;
  text_traditional: string;
  text_simplified: string;
}

export interface Work {
  id: string;
  title_traditional: string;
  title_simplified: string;
  author_id?: string | null;
  author_name_traditional?: string | null;
  author_name_simplified?: string | null;
  dynasty?: string | null;
  genre: string;
  form_type?: string | null;
  rhythmic?: string | null;
  collection_id?: string | null;
  collection_title_simplified?: string | null;
  collection_title_traditional?: string | null;
  author_description_simplified?: string | null;
  author_description_traditional?: string | null;
  content_traditional: string[];
  content_simplified: string[];
  tags?: string[];
  popularity_score?: number;
  rank_metrics?: RankMetrics | null;
  rank_source?: string | null;
  word_count?: number;
  line_count?: number;
}

export interface SearchResult {
  entity_type: "work" | "node" | string;
  entity_id: string;
  title: string;
  author?: string | null;
  dynasty?: string | null;
  genre?: string | null;
  collection?: string | null;
  collection_slug?: string | null;
  snippet?: string | null;
}

// Compact projection of a Work, fetched from /api/works/compact.
// Smaller payload than Work (5-10x) for list-pages.
export interface CompactPoem {
  id: string;
  title_traditional: string | null;
  author_id: string | null;
  author_name_traditional: string | null;
  dynasty: string | null;
  genre: string;
  preview_traditional: string;
  popularity_score?: number;
}

export interface Insight {
  id: string;
  poem_id: string;
  translation: string;
  context: string;
  themes: string[];
  created_at: string;
}

export async function getPoems(
  page = 1,
  pageSize = 20,
  dynasty?: string,
  poemType?: string
): Promise<PaginatedResponse<Poem>> {
  const data = await getWorks(page, pageSize, poemType, dynasty);
  return { ...data, items: data.items.map(workToPoem) };
}

export async function getPoem(id: string): Promise<Poem> {
  return workToPoem(await getWork(id));
}

export async function getRandomPoem(): Promise<Poem> {
  const res = await fetch(`${API_BASE}/api/works/random`);
  if (!res.ok) throw new Error('Failed to fetch random poem');
  const json = await res.json();
  return workToPoem(json.data);
}

export async function getPopularWorks(
  kind: "works" | "poetry" | "ci" | "intro" = "works",
  page = 1,
  pageSize = 10,
  authorId?: string
): Promise<PaginatedResponse<Work>> {
  const params = new URLSearchParams({
    kind,
    page: page.toString(),
    page_size: pageSize.toString(),
  });
  if (authorId) params.set("author_id", authorId);
  const res = await fetch(`${API_BASE}/api/works/popular?${params}`);
  if (!res.ok) throw new Error("Failed to fetch popular works");
  const json = await res.json();
  return json.data;
}

export async function getPopularPoems(
  kind: "works" | "poetry" | "ci" | "intro" = "works",
  page = 1,
  pageSize = 10,
  authorId?: string
): Promise<PaginatedResponse<Poem>> {
  const data = await getPopularWorks(kind, page, pageSize, authorId);
  return { ...data, items: data.items.map(workToPoem) };
}

export async function getAuthorPopularPoems(authorId: string, page = 1, pageSize = 10): Promise<PaginatedResponse<Poem>> {
  return getPopularPoems("works", page, pageSize, authorId);
}

export async function searchPoems(q: string, page = 1): Promise<PaginatedResponse<Poem>> {
  const data = await getWorks(page, 20, undefined, undefined, q);
  return { ...data, items: data.items.map(workToPoem) };
}

export async function getAuthorPoems(authorId: string, page = 1, pageSize = 20): Promise<PaginatedResponse<Poem>> {
  const params = new URLSearchParams({
    author_id: authorId,
    page: page.toString(),
    page_size: pageSize.toString(),
  });
  const res = await fetch(`${API_BASE}/api/works?${params}`);
  if (!res.ok) throw new Error('Failed to fetch author poems');
  const json = await res.json();
  const data = json.data as PaginatedResponse<Work>;
  return { ...data, items: data.items.map(workToPoem) };
}

// Compact endpoint variants — list pages should prefer these.
// /api/works/compact returns slim objects (8-9 fields) that map cleanly to the
// existing Poem shape via compactPoemToPoem, so no UI changes are needed.
export async function getCompactWorks(
  page = 1,
  pageSize = 20,
  genre?: string,
  dynasty?: string,
  q?: string,
  authorId?: string
): Promise<PaginatedResponse<CompactPoem>> {
  const params = new URLSearchParams({
    page: page.toString(),
    page_size: pageSize.toString(),
  });
  if (genre) params.append('genre', genre);
  if (dynasty) params.append('dynasty', dynasty);
  if (q) params.append('q', q);
  if (authorId) params.append('author_id', authorId);
  const res = await fetch(`${API_BASE}/api/compact/works?${params}`);
  if (!res.ok) throw new Error('Failed to fetch compact works');
  const json = await res.json();
  return json.data;
}

export async function getCompactPopular(
  kind: "works" | "poetry" | "ci" | "intro" = "works",
  page = 1,
  pageSize = 10,
  // Accept either the legacy 4th-arg authorId string or the newer
  // options object { authorId, shuffle } so old call sites still
  // compile after the home-page shuffle change.
  legacyAuthorIdOrOpts: string | { authorId?: string; shuffle?: string } = {}
): Promise<PaginatedResponse<CompactPoem>> {
  const opts =
    typeof legacyAuthorIdOrOpts === "string"
      ? { authorId: legacyAuthorIdOrOpts }
      : legacyAuthorIdOrOpts;
  const params = new URLSearchParams({
    kind,
    page: page.toString(),
    page_size: pageSize.toString(),
  });
  if (opts.authorId) params.append("author_id", opts.authorId);
  if (opts.shuffle) params.append("shuffle", opts.shuffle);
  const res = await fetch(`${API_BASE}/api/compact/works/popular?${params}`);
  if (!res.ok) throw new Error("Failed to fetch compact popular");
  const json = await res.json();
  return json.data;
}

// Bulk fetch compact works by id list — used by personal shelves
// (collections, history) to avoid N round-trips of /api/works/:id.
export async function getCompactWorksByIds(ids: string[]): Promise<PaginatedResponse<CompactPoem>> {
  if (!ids.length) {
    return { items: [], total: 0, page: 1, page_size: 0, total_pages: 0 };
  }
  const params = new URLSearchParams({ ids: ids.join(",") });
  const res = await fetch(`${API_BASE}/api/compact/works?${params}`);
  if (!res.ok) throw new Error('Failed to fetch compact works by ids');
  const json = await res.json();
  return json.data;
}

export function compactPoemToPoem(c: CompactPoem): Poem {
  return {
    id: c.id,
    title: c.title_traditional || '',
    title_simplified: null,
    content: c.preview_traditional ? [c.preview_traditional] : [],
    content_simplified: null,
    author: c.author_name_traditional || '佚名',
    author_id: c.author_id || '',
    dynasty: c.dynasty || '',
    poem_type: c.genre,
    form_type: null,
    tags: [],
    popularity_score: c.popularity_score || 0,
    rank_metrics: null,
  };
}

export function compactPoemsToPoems(list: CompactPoem[]): Poem[] {
  return list.map(compactPoemToPoem);
}


export async function getAuthor(id: string): Promise<Author> {
  const res = await fetch(`${API_BASE}/api/authors/${id}`);
  if (!res.ok) throw new Error('Failed to fetch author');
  const json = await res.json();
  return json.data;
}

export async function getAuthors(dynasty?: string): Promise<Author[]> {
  const params = dynasty ? `?dynasty=${encodeURIComponent(dynasty)}` : '';
  const res = await fetch(`${API_BASE}/api/authors${params}`);
  if (!res.ok) throw new Error('Failed to fetch authors');
  const json = await res.json();
  return json.data?.items || json.data || [];
}

export async function getDynasties(): Promise<Dynasty[]> {
  const res = await fetch(`${API_BASE}/api/dynasties`);
  if (!res.ok) throw new Error('Failed to fetch dynasties');
  const json = await res.json();
  return json.data;
}

export async function getInsight(poemId: string): Promise<Insight | null> {
  const res = await fetch(`${API_BASE}/api/insights/${poemId}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('Failed to fetch insight');
  const json = await res.json();
  return json.data;
}

export async function generateInsight(poemId: string): Promise<Insight> {
  const res = await fetch(`${API_BASE}/api/insights/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ poem_id: poemId }),
  });
  if (!res.ok) throw new Error('Failed to generate insight');
  const json = await res.json();
  return json.data;
}

export async function getClassicalTexts(): Promise<Poem[]> {
  const data = await getWorks(1, 20, "shijing");
  return data.items.map(workToPoem);
}

export async function getWorks(
  page = 1,
  pageSize = 20,
  genre?: string,
  dynasty?: string,
  q?: string
): Promise<PaginatedResponse<Work>> {
  const params = new URLSearchParams({
    page: page.toString(),
    page_size: pageSize.toString(),
  });
  if (genre) params.append("genre", genre);
  const normalizedDynasty = normalizeDynasty(dynasty);
  if (normalizedDynasty) params.append("dynasty", normalizedDynasty);
  if (q) params.append("q", q);
  const res = await fetch(`${API_BASE}/api/works?${params}`);
  if (!res.ok) throw new Error("Failed to fetch works");
  const json = await res.json();
  return json.data;
}

export async function getWork(id: string): Promise<Work & { paragraphs: TextParagraph[] }> {
  const res = await fetch(`${API_BASE}/api/works/${id}`);
  if (!res.ok) throw new Error("Failed to fetch work");
  const json = await res.json();
  return json.data;
}

export async function getCollections(type?: string): Promise<ContentCollection[]> {
  const params = type ? `?type=${encodeURIComponent(type)}` : "";
  const res = await fetch(`${API_BASE}/api/library/collections${params}`);
  if (!res.ok) throw new Error("Failed to fetch collections");
  const json = await res.json();
  return json.data;
}

export async function getCollection(id: string): Promise<ContentCollection & { root_nodes: BookNode[] }> {
  const res = await fetch(`${API_BASE}/api/library/collections/${id}`);
  if (!res.ok) throw new Error("Failed to fetch collection");
  const json = await res.json();
  return json.data;
}

export async function getBookNode(id: string): Promise<BookNode> {
  const res = await fetch(`${API_BASE}/api/library/nodes/${id}`);
  if (!res.ok) throw new Error("Failed to fetch node");
  const json = await res.json();
  return json.data;
}

export async function searchContent(q: string, page = 1): Promise<PaginatedResponse<SearchResult>> {
  const params = new URLSearchParams({ q, page: page.toString(), page_size: "20" });
  const res = await fetch(`${API_BASE}/api/search?${params}`);
  if (!res.ok) throw new Error("Failed to search content");
  const json = await res.json();
  return json.data;
}

export function workToPoem(work: Work): Poem {
  return {
    id: work.id,
    title: work.title_traditional || work.title_simplified,
    title_simplified: work.title_simplified,
    content: work.content_traditional || [],
    content_simplified: work.content_simplified || [],
    author: work.author_name_traditional || work.author_name_simplified || "佚名",
    author_id: work.author_id || "",
    dynasty: work.dynasty || "",
    poem_type: work.genre,
    form_type: work.form_type || work.rhythmic || null,
    tags: work.tags || [],
    popularity_score: work.popularity_score || 0,
    rank_metrics: work.rank_metrics || null,
  };
}
