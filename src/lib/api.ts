const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://poetry-garden-api.luyanzhou2023.workers.dev';

export const POEM_TYPE_NAMES: Record<string, string> = {
  shi: "诗", ci: "词", qu: "曲",
  shijing: "诗经", chuci: "楚辞",
  lunyu: "论语", mengxue: "蒙学",
  essay: "散文", classical: "经典",
};

export interface Poem {
  id: string;
  title: string;
  content: string;
  author: string;
  author_id: string;
  dynasty: string;
  poem_type: string;
  translation?: string;
  annotation?: string;
  section?: string;
  chapter?: string;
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
  const params = new URLSearchParams({
    page: page.toString(),
    page_size: pageSize.toString(),
  });
  if (dynasty) params.append('dynasty', dynasty);
  if (poemType) params.append('poem_type', poemType);

  const res = await fetch(`${API_BASE}/api/poems?${params}`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Failed to fetch poems');
  return res.json();
}

export async function getPoem(id: string): Promise<Poem> {
  const res = await fetch(`${API_BASE}/api/poems/${id}`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Failed to fetch poem');
  return res.json();
}

export async function getRandomPoem(): Promise<Poem> {
  const res = await fetch(`${API_BASE}/api/poems/random`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Failed to fetch random poem');
  return res.json();
}

export async function searchPoems(q: string, page = 1): Promise<PaginatedResponse<Poem>> {
  const params = new URLSearchParams({ q, page: page.toString(), page_size: '20' });
  const res = await fetch(`${API_BASE}/api/poems/search/?${params}`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Failed to search poems');
  return res.json();
}

export async function getAuthorPoems(authorId: string, page = 1, pageSize = 20): Promise<PaginatedResponse<Poem>> {
  const params = new URLSearchParams({
    author_id: authorId,
    page: page.toString(),
    page_size: pageSize.toString(),
  });
  const res = await fetch(`${API_BASE}/api/poems?${params}`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Failed to fetch author poems');
  return res.json();
}

export async function getAuthor(id: string): Promise<Author> {
  const res = await fetch(`${API_BASE}/api/authors/${id}`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Failed to fetch author');
  return res.json();
}

export async function getAuthors(dynastyId?: number): Promise<Author[]> {
  const params = dynastyId ? `?dynasty_id=${dynastyId}` : '';
  const res = await fetch(`${API_BASE}/api/authors${params}`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Failed to fetch authors');
  return res.json();
}

export async function getDynasties(): Promise<Dynasty[]> {
  const res = await fetch(`${API_BASE}/api/dynasties`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Failed to fetch dynasties');
  return res.json();
}

export async function getInsight(poemId: string): Promise<Insight | null> {
  const res = await fetch(`${API_BASE}/api/insights/${poemId}`, {
    cache: 'no-store',
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('Failed to fetch insight');
  return res.json();
}

export async function generateInsight(poemId: string): Promise<Insight> {
  const res = await fetch(`${API_BASE}/api/insights/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ poem_id: poemId }),
  });
  if (!res.ok) throw new Error('Failed to generate insight');
  return res.json();
}

export async function getClassicalTexts(): Promise<Poem[]> {
  const res = await fetch(`${API_BASE}/api/poems?poem_type=classical`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Failed to fetch classical texts');
  const data = await res.json();
  return data.items || data;
}
