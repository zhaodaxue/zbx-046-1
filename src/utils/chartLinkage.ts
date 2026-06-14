import type { StreetlightEvent, RoadCompareItem } from '../types';

export function getUniqueRoadNames(events: StreetlightEvent[]): string[] {
  const set = new Set<string>();
  for (const ev of events) {
    if (ev.roadName) set.add(ev.roadName);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'zh-CN'));
}

export function filterEventsByRoad(
  events: StreetlightEvent[],
  roadName: string
): StreetlightEvent[] {
  return events.filter((e) => e.roadName === roadName);
}

export function buildRoadCompareData(
  events: StreetlightEvent[],
  roadName: string
): RoadCompareItem[] {
  const roadEvents = filterEventsByRoad(events, roadName);
  if (roadEvents.length === 0) return [];

  const withMinutes = roadEvents.map((ev) => ({
    poleId: ev.poleId,
    faultTime: ev.faultTime,
    repairMinutes:
      ev.repairMinutes != null
        ? ev.repairMinutes
        : ev.elapsedMinutes != null
          ? ev.elapsedMinutes
          : 0,
    isUnrecovered: ev.restoreTime == null,
  }));

  const sorted = [...withMinutes].sort((a, b) => b.repairMinutes - a.repairMinutes);
  const maxVal = Math.max(1, ...sorted.map((r) => r.repairMinutes));

  return sorted.map((r) => ({
    ...r,
    barWidthPercent: Math.min(100, Math.round((r.repairMinutes / maxVal) * 100)),
  }));
}

export function getRoadEventCount(
  events: StreetlightEvent[],
  roadName: string
): { total: number; recovered: number; unrecovered: number } {
  const roadEvents = filterEventsByRoad(events, roadName);
  const recovered = roadEvents.filter((e) => e.restoreTime != null).length;
  return {
    total: roadEvents.length,
    recovered,
    unrecovered: roadEvents.length - recovered,
  };
}

export function getRoadAverageMinutes(
  events: StreetlightEvent[],
  roadName: string
): number | null {
  const roadEvents = filterEventsByRoad(events, roadName).filter(
    (e) => e.repairMinutes != null
  );
  if (roadEvents.length === 0) return null;
  const sum = roadEvents.reduce((acc, e) => acc + (e.repairMinutes ?? 0), 0);
  return Math.round((sum / roadEvents.length) * 10) / 10;
}

export function severityLevelForMinutes(minutes: number): 0 | 1 | 2 | 3 {
  if (minutes <= 30) return 0;
  if (minutes <= 60) return 1;
  if (minutes <= 120) return 2;
  return 3;
}

export function severityClass(level: 0 | 1 | 2 | 3): string {
  switch (level) {
    case 0:
      return 'bg-teal-400/15 text-teal-400 border-teal-400/30';
    case 1:
      return 'bg-lamp-400/15 text-lamp-400 border-lamp-400/30';
    case 2:
      return 'bg-orange-400/15 text-orange-400 border-orange-400/30';
    case 3:
      return 'bg-alert-500/15 text-alert-400 border-alert-500/40';
  }
}
