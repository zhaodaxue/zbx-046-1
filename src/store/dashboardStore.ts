import { create } from 'zustand';
import type { StreetlightEvent, BucketKey } from '../types';
import { loadCSVFromUrl } from '../utils/csvParser';
import { hasAnyEventInBucketForRoad } from '../utils/bucketFilter';

function recalculateElapsed(events: StreetlightEvent[], now: Date): StreetlightEvent[] {
  return events.map((ev) => {
    if (ev.restoreTime != null) return ev;
    const ms = now.getTime() - ev.faultTime.getTime();
    const elapsed = Math.max(0, Math.floor(ms / 60000));
    if (elapsed === ev.elapsedMinutes) return ev;
    return { ...ev, elapsedMinutes: elapsed };
  });
}

interface DashboardState {
  events: StreetlightEvent[];
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  selectedRoad: string | null;
  focusedBucket: BucketKey | null;
  focusAutoClearedRoadReason: string | null;
  autoRefreshEnabled: boolean;
  _elapsedTimerId: number | null;
  _fullRefreshTimerId: number | null;
  loadData: (url?: string, options?: { silent?: boolean }) => Promise<void>;
  refreshElapsedOnly: () => void;
  setSelectedRoad: (road: string | null) => void;
  toggleFocusBucket: (bucket: BucketKey) => void;
  clearFocusBucket: () => void;
  clearFocusAutoClearedReason: () => void;
  enableAutoRefresh: () => void;
  disableAutoRefresh: () => void;
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  events: [],
  loading: true,
  error: null,
  lastUpdated: null,
  selectedRoad: null,
  focusedBucket: null,
  focusAutoClearedRoadReason: null,
  autoRefreshEnabled: false,
  _elapsedTimerId: null,
  _fullRefreshTimerId: null,

  loadData: async (url, options) => {
    const silent = options?.silent ?? false;
    if (!silent) set({ loading: true, error: null });
    try {
      const events = await loadCSVFromUrl(url);
      set({
        events,
        loading: false,
        error: null,
        lastUpdated: new Date(),
      });
    } catch (err) {
      const state = get();
      set({
        loading: false,
        error: err instanceof Error ? err.message : '数据加载失败',
        lastUpdated: state.events.length > 0 ? state.lastUpdated : null,
      });
    }
  },

  refreshElapsedOnly: () => {
    const { events } = get();
    if (events.length === 0) return;
    const updated = recalculateElapsed(events, new Date());
    set({ events: updated });
  },

  setSelectedRoad: (road) => set({ selectedRoad: road }),

  toggleFocusBucket: (bucket) => {
    const state = get();
    if (state.focusedBucket === bucket) {
      set({ focusedBucket: null });
      return;
    }

    if (
      state.selectedRoad &&
      !hasAnyEventInBucketForRoad(state.events, state.selectedRoad, bucket)
    ) {
      set({
        focusedBucket: bucket,
        selectedRoad: null,
        focusAutoClearedRoadReason: `当前选中路段在「${bucket}」区间无事件，已自动清除路段选择`,
      });
      return;
    }

    set({ focusedBucket: bucket, focusAutoClearedRoadReason: null });
  },

  clearFocusBucket: () => set({ focusedBucket: null }),

  clearFocusAutoClearedReason: () => set({ focusAutoClearedRoadReason: null }),

  enableAutoRefresh: () => {
    const state = get();
    if (state.autoRefreshEnabled) return;

    if (typeof window !== 'undefined') {
      const elapsedTimer = window.setInterval(() => {
        get().refreshElapsedOnly();
      }, 30 * 1000);

      const fullTimer = window.setInterval(() => {
        get().loadData(undefined, { silent: true });
      }, 5 * 60 * 1000);

      set({
        autoRefreshEnabled: true,
        _elapsedTimerId: elapsedTimer,
        _fullRefreshTimerId: fullTimer,
      });
    }
  },

  disableAutoRefresh: () => {
    const state = get();
    if (state._elapsedTimerId != null && typeof window !== 'undefined') {
      window.clearInterval(state._elapsedTimerId);
    }
    if (state._fullRefreshTimerId != null && typeof window !== 'undefined') {
      window.clearInterval(state._fullRefreshTimerId);
    }
    set({
      autoRefreshEnabled: false,
      _elapsedTimerId: null,
      _fullRefreshTimerId: null,
    });
  },
}));
