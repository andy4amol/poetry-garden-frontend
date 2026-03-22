import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Charset = 'simplified' | 'traditional';
export type FontSize = 'small' | 'medium' | 'large';

interface User {
  id: string;
  username: string;
  email: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
}

interface PreferencesState {
  charset: Charset;
  showPinyin: boolean;
  fontSize: FontSize;
  setCharset: (charset: Charset) => void;
  setShowPinyin: (show: boolean) => void;
  setFontSize: (size: FontSize) => void;
}

interface CollectionState {
  collectionIds: string[];
  readingHistory: string[];
  addToCollection: (poemId: string) => void;
  removeFromCollection: (poemId: string) => void;
  addToHistory: (poemId: string) => void;
  isInCollection: (poemId: string) => boolean;
  clearHistory: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      login: (user, token) => set({ user, token, isAuthenticated: true }),
      logout: () => set({ user: null, token: null, isAuthenticated: false }),
    }),
    {
      name: 'auth-storage',
    }
  )
);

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
    {
      name: 'preferences-storage',
    }
  )
);

export const useCollectionStore = create<CollectionState>()(
  persist(
    (set, get) => ({
      collectionIds: [],
      readingHistory: [],
      addToCollection: (poemId) =>
        set((state) => ({
          collectionIds: state.collectionIds.includes(poemId)
            ? state.collectionIds
            : [...state.collectionIds, poemId],
        })),
      removeFromCollection: (poemId) =>
        set((state) => ({
          collectionIds: state.collectionIds.filter((id) => id !== poemId),
        })),
      addToHistory: (poemId) =>
        set((state) => {
          const filtered = state.readingHistory.filter((id) => id !== poemId);
          return {
            readingHistory: [poemId, ...filtered].slice(0, 50),
          };
        }),
      isInCollection: (poemId) => get().collectionIds.includes(poemId),
      clearHistory: () => set({ readingHistory: [] }),
    }),
    {
      name: 'collection-storage',
    }
  )
);
