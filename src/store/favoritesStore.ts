import { create } from 'zustand';
import { api } from '../lib/api';

interface FavoritesState {
  favoriteIds: Set<string>;
  fetchFavorites: () => Promise<void>;
  toggleFavorite: (id: string) => Promise<boolean>;
  isFavorite: (id: string) => boolean;
}

export const useFavoritesStore = create<FavoritesState>((set, get) => ({
  favoriteIds: new Set<string>(),

  fetchFavorites: async () => {
    try {
      const favs = await api.getMyFavorites();
      const ids = new Set(favs.map(f => f.id));
      set({ favoriteIds: ids });
    } catch (err) {
      console.warn('Could not fetch favorites:', err);
    }
  },

  toggleFavorite: async (id: string) => {
    try {
      const result = await api.toggleFavorite(id);
      const newFavs = new Set(get().favoriteIds);
      if (result.isFavorite) {
        newFavs.add(id);
      } else {
        newFavs.delete(id);
      }
      set({ favoriteIds: newFavs });
      return result.isFavorite;
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
      return false;
    }
  },

  isFavorite: (id: string) => {
    return get().favoriteIds.has(id);
  },
}));
