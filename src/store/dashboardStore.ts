import { create } from 'zustand';
import type { StreetlightEvent } from '../types';
import { loadCSVFromUrl } from '../utils/csvParser';

interface DashboardState {
  events: StreetlightEvent[];
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  selectedRoad: string | null;
  loadData: (url?: string) => Promise<void>;
  setSelectedRoad: (road: string | null) => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  events: [],
  loading: true,
  error: null,
  lastUpdated: null,
  selectedRoad: null,
  loadData: async (url) => {
    set({ loading: true, error: null });
    try {
      const events = await loadCSVFromUrl(url);
      set({
        events,
        loading: false,
        lastUpdated: new Date(),
        selectedRoad: null,
      });
    } catch (err) {
      set({
        loading: false,
        error: err instanceof Error ? err.message : '数据加载失败',
        events: [],
        lastUpdated: null,
      });
    }
  },
  setSelectedRoad: (road) => set({ selectedRoad: road }),
}));
