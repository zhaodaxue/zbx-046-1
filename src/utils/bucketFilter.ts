import type { StreetlightEvent, BucketKey } from '../types';
import { BUCKET_DEFS } from './bucketStats';

export interface RoadRankingItem {
  roadName: string;
  count: number;
  barWidthPercent: number;
}

export function filterByBucket(
  events: StreetlightEvent[],
  bucket: BucketKey | null,
  options: { useRepairMinutes?: boolean } = {}
): StreetlightEvent[] {
  if (!bucket) return events;
  const def = BUCKET_DEFS[bucket];
  if (!def) return events;
  const useRepair = options.useRepairMinutes ?? true;
  return events.filter((ev) => {
    const m = useRepair ? ev.repairMinutes : ev.elapsedMinutes;
    if (m == null) return false;
    return def.match(m);
  });
}

export function filterUnrecoveredByBucket(
  events: StreetlightEvent[],
  bucket: BucketKey | null
): StreetlightEvent[] {
  const unrecovered = events.filter(
    (e) => e.restoreTime == null && e.elapsedMinutes != null
  );
  if (!bucket) {
    return unrecovered.sort(
      (a, b) => (b.elapsedMinutes ?? 0) - (a.elapsedMinutes ?? 0)
    );
  }
  const def = BUCKET_DEFS[bucket];
  return unrecovered
    .filter((ev) => {
      const m = ev.elapsedMinutes;
      return m != null && def.match(m);
    })
    .sort((a, b) => (b.elapsedMinutes ?? 0) - (a.elapsedMinutes ?? 0));
}

export function filterRecoveredByBucket(
  events: StreetlightEvent[],
  bucket: BucketKey | null
): StreetlightEvent[] {
  const recovered = events.filter((e) => e.repairMinutes != null);
  if (!bucket) return recovered;
  const def = BUCKET_DEFS[bucket];
  return recovered.filter((ev) => {
    const m = ev.repairMinutes;
    return m != null && def.match(m);
  });
}

export function filterRoadEventsByBucket(
  events: StreetlightEvent[],
  roadName: string,
  bucket: BucketKey | null
): StreetlightEvent[] {
  const roadEvents = events.filter((e) => e.roadName === roadName);
  if (!bucket) return roadEvents;
  const def = BUCKET_DEFS[bucket];
  return roadEvents.filter((ev) => {
    if (ev.restoreTime != null) {
      const m = ev.repairMinutes;
      return m != null && def.match(m);
    }
    const m = ev.elapsedMinutes;
    return m != null && def.match(m);
  });
}

export function countRoadEventsInBucket(
  events: StreetlightEvent[],
  roadName: string,
  bucket: BucketKey | null
): { total: number; recovered: number; unrecovered: number } {
  const filtered = filterRoadEventsByBucket(events, roadName, bucket);
  const recovered = filtered.filter((e) => e.restoreTime != null).length;
  return {
    total: filtered.length,
    recovered,
    unrecovered: filtered.length - recovered,
  };
}

export function buildRoadRanking(
  events: StreetlightEvent[],
  bucket: BucketKey | null,
  limit: number = 8
): RoadRankingItem[] {
  const filtered = bucket
    ? filterByBucket(events, bucket, { useRepairMinutes: false })
    : events;

  const counts = new Map<string, number>();
  for (const ev of filtered) {
    counts.set(ev.roadName, (counts.get(ev.roadName) ?? 0) + 1);
  }

  const list = Array.from(counts.entries())
    .map(([roadName, count]) => ({ roadName, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);

  if (list.length === 0) return [];
  const max = Math.max(1, ...list.map((r) => r.count));
  return list.map((r) => ({
    ...r,
    barWidthPercent: Math.min(100, Math.round((r.count / max) * 100)),
  }));
}

export function hasAnyEventInBucketForRoad(
  events: StreetlightEvent[],
  roadName: string,
  bucket: BucketKey | null
): boolean {
  return filterRoadEventsByBucket(events, roadName, bucket).length > 0;
}
