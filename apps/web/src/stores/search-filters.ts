import { create } from 'zustand';

/**
 * Seeker discovery filters — UI/client state only (no server data here, per
 * nextjs-conventions). The provider search query is derived from this store.
 */
export interface SearchFiltersState {
  categoryId?: string;
  lat: number;
  lng: number;
  radiusKm: number;
  /** Provider whose card is hovered, mirrored on the map. */
  hoveredProviderId?: string;

  setCategory: (categoryId?: string) => void;
  setLocation: (lat: number, lng: number) => void;
  setRadiusKm: (radiusKm: number) => void;
  setHoveredProvider: (id?: string) => void;
  init: (filters: Partial<Pick<SearchFiltersState, 'categoryId' | 'lat' | 'lng' | 'radiusKm'>>) => void;
}

// Default centre matches the seed metro so the first search returns results.
const DEFAULT_CENTER = { lat: 40.7128, lng: -74.006 };

export const useSearchFilters = create<SearchFiltersState>((set) => ({
  lat: DEFAULT_CENTER.lat,
  lng: DEFAULT_CENTER.lng,
  radiusKm: 25,

  setCategory: (categoryId) => set({ categoryId }),
  setLocation: (lat, lng) => set({ lat, lng }),
  setRadiusKm: (radiusKm) => set({ radiusKm }),
  setHoveredProvider: (hoveredProviderId) => set({ hoveredProviderId }),
  init: (filters) => set((state) => ({ ...state, ...filters })),
}));
