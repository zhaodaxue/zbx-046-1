import type { StreetlightEvent, BucketStat, BucketKey } from '../types';

export const BUCKET_DEFS: Record<
  BucketKey,
  {
    label: string;
    min: number;
    max: number;
    color: string;
    gradientFrom: string;
    gradientTo: string;
    match: (m: number) => boolean;
  }
> = {
  A: {
    label: '0–30 分钟',
    min: 0,
    max: 30,
    color: '#4ECDC4',
    gradientFrom: 'from-teal-400/90',
    gradientTo: 'to-teal-500/60',
    match: (m) => m >= 0 && m <= 30,
  },
  B: {
    label: '31–60 分钟',
    min: 31,
    max: 60,
    color: '#F9C74F',
    gradientFrom: 'from-lamp-400/90',
    gradientTo: 'to-lamp-500/60',
    match: (m) => m >= 31 && m <= 60,
  },
  C: {
    label: '61–120 分钟',
    min: 61,
    max: 120,
    color: '#F59E0B',
    gradientFrom: 'from-lamp-500/90',
    gradientTo: 'to-orange-500/60',
    match: (m) => m >= 61 && m <= 120,
  },
  D: {
    label: '120+ 分钟',
    min: 121,
    max: Infinity,
    color: '#FF6B6B',
    gradientFrom: 'from-alert-400/90',
    gradientTo: 'to-alert-600/60',
    match: (m) => m >= 121,
  },
};

const BUCKET_ORDER: BucketKey[] = ['A', 'B', 'C', 'D'];

export function getRecoveredEvents(events: StreetlightEvent[]): StreetlightEvent[] {
  return events.filter((e) => e.repairMinutes != null);
}

export function getUnrecoveredEvents(events: StreetlightEvent[]): StreetlightEvent[] {
  return events
    .filter((e) => e.repairMinutes == null && e.elapsedMinutes != null)
    .sort((a, b) => (b.elapsedMinutes ?? 0) - (a.elapsedMinutes ?? 0));
}

export function computeBucketStats(events: StreetlightEvent[]): BucketStat[] {
  const recovered = getRecoveredEvents(events);
  const total = recovered.length;

  const counts: Record<BucketKey, number> = { A: 0, B: 0, C: 0, D: 0 };
  for (const ev of recovered) {
    const m = ev.repairMinutes!;
    for (const key of BUCKET_ORDER) {
      if (BUCKET_DEFS[key].match(m)) {
        counts[key]++;
        break;
      }
    }
  }

  return BUCKET_ORDER.map((key) => {
    const def = BUCKET_DEFS[key];
    const count = counts[key];
    return {
      bucketKey: key,
      bucketLabel: def.label,
      count,
      percentage: total === 0 ? 0 : Math.round((count / total) * 1000) / 10,
      color: def.color,
      gradientFrom: def.gradientFrom,
      gradientTo: def.gradientTo,
      min: def.min,
      max: def.max,
    };
  });
}

export function getTotalRecovered(events: StreetlightEvent[]): number {
  return getRecoveredEvents(events).length;
}

export function getTotalUnrecovered(events: StreetlightEvent[]): number {
  return events.length - getRecoveredEvents(events).length;
}

export function getAverageRepairMinutes(events: StreetlightEvent[]): number | null {
  const recovered = getRecoveredEvents(events);
  if (recovered.length === 0) return null;
  const sum = recovered.reduce((acc, e) => acc + (e.repairMinutes ?? 0), 0);
  return Math.round((sum / recovered.length) * 10) / 10;
}

export function getMedianRepairMinutes(events: StreetlightEvent[]): number | null {
  const recovered = getRecoveredEvents(events);
  if (recovered.length === 0) return null;
  const sorted = [...recovered]
    .map((e) => e.repairMinutes ?? 0)
    .sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? Math.round(((sorted[mid - 1] + sorted[mid]) / 2) * 10) / 10
    : sorted[mid];
}
