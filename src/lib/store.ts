import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Charset = 'simplified' | 'traditional';
export type FontSize = 'small' | 'medium' | 'large';

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  'https://poetry-garden-api.luyanzhou2023.workers.dev';

// =====================================================================
// Auth
// =====================================================================

interface User {
  id: string;
  username: string;
  email: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  /** @deprecated use loginAsync. Kept for callers that already possess the
   *  token (e.g. cold-load hydration). */
  login: (user: User, token: string) => void;
  loginAsync: (email: string, password: string) => Promise<void>;
  registerAsync: (
    email: string,
    password: string,
    username?: string
  ) => Promise<void>;
  logout: () => void;
}

interface AuthFetchOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
}

/** Internal: low-level fetch with Bearer header. Reads the token from the
 *  persisted zustand store — without this, our auth-aware callers would not
 *  know the live token value during the same render cycle. */
async function authFetch<T>(path: string, opts: AuthFetchOptions = {}): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  // Read token directly via useAuthStore.getState() to avoid React hooks
  // ordering inside a non-React helper.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const authState = useAuthStore.getState();
  if (authState.token) headers.Authorization = `Bearer ${authState.token}`;
  const res = await fetch(`${API_BASE}${path}`, {
    method: opts.method ?? 'GET',
    headers,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const json = (await res.json().catch(() => ({
    success: false,
    error: 'Invalid JSON',
  }))) as { success: boolean; error?: string; message?: string; data?: T };
  if (!res.ok || !json.success) {
    throw new Error(json.error || json.message || `请求 ${path} 失败`);
  }
  return json.data as T;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      login: (user, token) => set({ user, token, isAuthenticated: true }),
      loginAsync: async (email, password) => {
        const data = await authFetch<{ token: string; user: User }>(
          '/api/auth/login',
          { method: 'POST', body: { email, password } }
        );
        set({ user: data.user, token: data.token, isAuthenticated: true });
      },
      registerAsync: async (email, password, username) => {
        const data = await authFetch<{ token: string; user: User }>(
          '/api/auth/register',
          {
            method: 'POST',
            body: { email, password, display_name: username },
          }
        );
        set({ user: data.user, token: data.token, isAuthenticated: true });
      },
      logout: () => set({ user: null, token: null, isAuthenticated: false }),
    }),
    { name: 'auth-storage' }
  )
);

// =====================================================================
// Collection + Reading History
// =====================================================================

interface CollectionState {
  collectionIds: string[];
  readingHistory: string[];
  addToCollection: (poemId: string) => Promise<void>;
  removeFromCollection: (poemId: string) => Promise<void>;
  addToHistory: (poemId: string) => void;
  isInCollection: (poemId: string) => boolean;
  clearHistory: () => Promise<void>;
}

export const useCollectionStore = create<CollectionState>()(
  persist(
    (set, get) => ({
      collectionIds: [],
      readingHistory: [],
      addToCollection: async (poemId) => {
        if (get().collectionIds.includes(poemId)) return;
        set((state) => ({ collectionIds: [...state.collectionIds, poemId] }));
        const auth = useAuthStore.getState().token;
        if (!auth) return;
        try {
          await authFetch('/api/collections', {
            method: 'POST',
            body: { content_type: 'work', content_id: poemId },
          });
        } catch {
          // Cloud sync is best-effort; local state already updated.
        }
      },
      removeFromCollection: async (poemId) => {
        set((state) => ({
          collectionIds: state.collectionIds.filter((id) => id !== poemId),
        }));
        const auth = useAuthStore.getState().token;
        if (!auth) return;
        try {
          // Resolve the server-side row id for this content_id, then delete
          // by that id (the server endpoint uses the row id, not the
          // content id).
          const list = await authFetch<{
            items: Array<{ id: string; content_id: string }>;
          }>('/api/collections?type=work&page_size=100', { method: 'GET' });
          const row = list.items.find((it) => it.content_id === poemId);
          if (row) {
            await authFetch(`/api/collections/${row.id}`, { method: 'DELETE' });
          }
        } catch {
          // ignore
        }
      },
      addToHistory: (poemId) =>
        set((state) => {
          const filtered = state.readingHistory.filter((id) => id !== poemId);
          return {
            readingHistory: [poemId, ...filtered].slice(0, 50),
          };
        }),
      isInCollection: (poemId) => get().collectionIds.includes(poemId),
      clearHistory: async () => {
        set({ readingHistory: [] });
      },
    }),
    { name: 'collection-storage' }
  )
);

// =====================================================================
// Preferences (Charset + Pinyin + Font Size)
// =====================================================================

interface PreferencesState {
  charset: Charset;
  showPinyin: boolean;
  fontSize: FontSize;
  setCharset: (charset: Charset) => void;
  setShowPinyin: (show: boolean) => void;
  setFontSize: (size: FontSize) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      charset: 'simplified',
      showPinyin: false,
      fontSize: 'medium',
      setCharset: (charset) => set({ charset }),
      setShowPinyin: (showPinyin) => set({ showPinyin }),
      setFontSize: (fontSize) => set({ fontSize }),
    }),
    { name: 'preferences-storage' }
  )
);
