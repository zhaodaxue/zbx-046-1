import { useMemo } from 'react';
import {
  BarChart3,
  MapPin,
  CheckCircle2,
  XCircle,
  X,
  Trophy,
  Filter,
} from 'lucide-react';
import type { StreetlightEvent } from '../types';
import { useDashboardStore } from '../store/dashboardStore';
import {
  buildRoadCompareData,
  getRoadEventCount,
  getRoadAverageMinutes,
  getUniqueRoadNames,
} from '../utils/chartLinkage';
import { buildRoadRanking, filterRoadEventsByBucket } from '../utils/bucketFilter';
import { BUCKET_DEFS } from '../utils/bucketStats';
import { formatDateTime, formatDuration } from '../utils/csvParser';

export function RoadCompareChart() {
  const { events, selectedRoad, setSelectedRoad, focusedBucket } = useDashboardStore();
  const roadNames = useMemo(() => getUniqueRoadNames(events), [events]);

  const focusedLabel = focusedBucket ? BUCKET_DEFS[focusedBucket].label : null;
  const focusedColor = focusedBucket ? BUCKET_DEFS[focusedBucket].color : null;

  const showRanking = focusedBucket != null && selectedRoad == null;

  const compareData = useMemo(() => {
    if (!selectedRoad) return [];
    const filtered = filterRoadEventsByBucket(events, selectedRoad, focusedBucket);
    return buildRoadCompareDataFromEvents(filtered);
  }, [events, selectedRoad, focusedBucket]);

  const ranking = useMemo(
    () => (showRanking ? buildRoadRanking(events, focusedBucket, 8) : []),
    [events, focusedBucket, showRanking]
  );

  const roadStats = useMemo(
    () =>
      selectedRoad
        ? countRoadBucketEvents(events, selectedRoad, focusedBucket)
        : null,
    [events, selectedRoad, focusedBucket]
  );

  const roadAvg = useMemo(
    () => (selectedRoad ? getRoadAverageMinutesBucket(events, selectedRoad, focusedBucket) : null),
    [events, selectedRoad, focusedBucket]
  );

  const maxMinutes = useMemo(() => {
    if (compareData.length === 0) return 0;
    return Math.max(...compareData.map((d) => d.repairMinutes));
  }, [compareData]);

  return (
    <section className="glass-card flex flex-col h-full min-h-[520px] overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
        <div className="flex items-center gap-3">
          <div
            className="flex items-center justify-center w-9 h-9 rounded-xl border"
            style={{
              backgroundColor: focusedColor ? `${focusedColor}15` : 'rgba(249, 199, 79, 0.15)',
              borderColor: focusedColor ? `${focusedColor}30` : 'rgba(249, 199, 79, 0.3)',
              boxShadow: focusedColor ? undefined : '0 0 20px rgba(249, 199, 79, 0.25)',
            }}
          >
            <BarChart3
              className="w-4.5 h-4.5"
              style={{ color: focusedColor ?? '#F9C74F' }}
            />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white/90">
              {showRanking ? '路段事件数排行' : '路段修复对比'}
            </h2>
            <p className="text-[11px] text-white/40 mt-0.5">
              {showRanking
                ? '当前聚焦区间内各路段事件数，点击进入条形对比'
                : '条形对比同一路段全部事件修复时长'}
            </p>
          </div>
        </div>
        {focusedBucket && (
          <span
            className="chip border flex items-center gap-1.5"
            style={{
              backgroundColor: `${focusedColor}18`,
              borderColor: `${focusedColor}40`,
              color: focusedColor,
            }}
          >
            <Filter className="w-3 h-3" />
            {focusedLabel}
          </span>
        )}
      </div>

      {showRanking ? (
        <RankingView
          ranking={ranking}
          focusedColor={focusedColor!}
          focusedLabel={focusedLabel!}
          onSelectRoad={(r) => setSelectedRoad(r)}
        />
      ) : !selectedRoad ? (
        <EmptyState roadNames={roadNames} onSelect={setSelectedRoad} events={events} />
      ) : (
        <div className="flex flex-col h-full overflow-hidden">
          <div className="px-5 py-3 border-b border-white/[0.05] flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3 flex-wrap">
              <div
                className="flex items-center gap-2 chip border"
                style={{
                  backgroundColor: focusedColor ? `${focusedColor}12` : 'rgba(249, 199, 79, 0.12)',
                  borderColor: focusedColor ? `${focusedColor}35` : 'rgba(249, 199, 79, 0.35)',
                  color: focusedColor ?? '#F9C74F',
                }}
              >
                <MapPin className="w-3 h-3" />
                <span className="font-medium">{selectedRoad}</span>
              </div>
              {roadStats && (
                <div className="flex items-center gap-2">
                  <span className="chip bg-teal-400/10 border border-teal-400/25 text-teal-400">
                    <CheckCircle2 className="w-3 h-3" />
                    已恢复 {roadStats.recovered}
                  </span>
                  <span
                    className={`chip border ${
                      roadStats.unrecovered > 0
                        ? 'bg-alert-500/12 border-alert-500/30 text-alert-400'
                        : 'bg-white/[0.04] border-white/[0.08] text-white/45'
                    }`}
                  >
                    <XCircle className="w-3 h-3" />
                    未恢复 {roadStats.unrecovered}
                  </span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-3">
              {roadAvg != null && (
                <div className="text-[11px] text-white/50">
                  平均修复{' '}
                  <span
                    className="font-mono font-bold"
                    style={{ color: focusedColor ?? '#F9C74F' }}
                  >
                    {formatDuration(roadAvg)}
                  </span>
                </div>
              )}
              <button
                onClick={() => setSelectedRoad(null)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] bg-white/[0.04] border border-white/[0.08] text-white/60 hover:text-white hover:bg-white/[0.08] hover:border-white/20 transition-all"
              >
                <X className="w-3 h-3" />
                {focusedBucket ? '返回排行' : '清除选择'}
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4">
            {compareData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-white/35 text-sm">
                该路段在当前区间内暂无历史事件
              </div>
            ) : (
              <ul className="space-y-2.5">
                {compareData.map((item, idx) => {
                  const isLong = item.repairMinutes > 120;
                  const isMedium = item.repairMinutes > 60;
                  const barColor = item.isUnrecovered
                    ? 'linear-gradient(90deg, #FF6B6B, #FF8A8A)'
                    : isLong
                      ? 'linear-gradient(90deg, #F59E0B, #FF6B6B)'
                      : isMedium
                        ? 'linear-gradient(90deg, #F9C74F, #F59E0B)'
                        : 'linear-gradient(90deg, #4ECDC4, #6EE7DE)';
                  return (
                    <li key={`${item.poleId}-${idx}`} className="group">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-white/75">
                            {item.poleId}
                          </span>
                          {item.isUnrecovered ? (
                            <span className="chip bg-alert-500/15 border border-alert-500/30 text-alert-400 text-[10px] animate-pulse-slow">
                              未恢复
                            </span>
                          ) : (
                            <span className="chip bg-teal-400/10 border border-teal-400/25 text-teal-400 text-[10px]">
                              已恢复
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-white/45">
                          <span>{formatDateTime(item.faultTime)}</span>
                          <span
                            className={`font-mono font-bold ${
                              item.isUnrecovered
                                ? 'text-alert-400'
                                : isLong
                                  ? 'text-orange-400'
                                  : isMedium
                                    ? 'text-lamp-400'
                                    : 'text-teal-400'
                            }`}
                          >
                            {item.repairMinutes}
                            <span className="text-[10px] opacity-60 ml-0.5">min</span>
                          </span>
                        </div>
                      </div>
                      <div className="relative h-7 rounded-lg bg-white/[0.04] border border-white/[0.06] overflow-hidden">
                        <div
                          className="absolute inset-y-0 left-0 rounded-lg transition-all duration-700 ease-out group-hover:brightness-110"
                          style={{
                            width: `${item.barWidthPercent}%`,
                            background: barColor,
                            boxShadow: `0 0 12px ${
                              item.isUnrecovered
                                ? 'rgba(255,107,107,0.35)'
                                : isLong
                                  ? 'rgba(245,158,11,0.3)'
                                  : 'rgba(78,205,196,0.3)'
                            }`,
                          }}
                        />
                        <div className="absolute inset-0 flex items-center px-3 text-[11px] font-mono font-medium text-white/80 drop-shadow-sm">
                          <span className="truncate">{formatDuration(item.repairMinutes)}</span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {maxMinutes > 0 && (
            <div className="px-5 py-3 border-t border-white/[0.05] flex items-center justify-between text-[10px] text-white/35">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-teal-400/70" /> 0–60
                <span className="w-2 h-2 rounded-full bg-lamp-400/70 ml-2" /> 61–120
                <span className="w-2 h-2 rounded-full bg-alert-400/70 ml-2" /> 120+ / 未恢复
              </div>
              <span>最长 {formatDuration(maxMinutes)}</span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

interface RankingViewProps {
  ranking: { roadName: string; count: number; barWidthPercent: number }[];
  focusedColor: string;
  focusedLabel: string;
  onSelectRoad: (road: string) => void;
}

function RankingView({ ranking, focusedColor, focusedLabel, onSelectRoad }: RankingViewProps) {
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="px-5 py-3 border-b border-white/[0.05] flex items-center justify-between">
        <div className="text-[11px] text-white/45">
          聚焦「{focusedLabel}」区间，按事件数降序 · 最多 8 条
        </div>
        <div className="text-[11px] text-white/35">共 {ranking.length} 条路段</div>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {ranking.length === 0 ? (
          <div className="h-full flex items-center justify-center text-white/35 text-sm">
            该区间内暂无事件数据
          </div>
        ) : (
          <ul className="space-y-2.5">
            {ranking.map((item, idx) => (
              <li key={item.roadName}>
                <button
                  type="button"
                  onClick={() => onSelectRoad(item.roadName)}
                  className="group w-full text-left"
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="flex items-center justify-center w-6 h-6 rounded-md font-mono text-[11px] font-bold"
                        style={{
                          backgroundColor:
                            idx === 0
                              ? 'rgba(249, 199, 79, 0.18)'
                              : idx === 1
                                ? 'rgba(200, 200, 200, 0.12)'
                                : idx === 2
                                  ? 'rgba(205, 127, 50, 0.15)'
                                  : 'rgba(255,255,255,0.04)',
                          color:
                            idx === 0
                              ? '#F9C74F'
                              : idx === 1
                                ? '#D1D5DB'
                                : idx === 2
                                  ? '#CD7F32'
                                  : 'rgba(255,255,255,0.5)',
                        }}
                      >
                        {idx < 3 ? <Trophy className="w-3 h-3" /> : idx + 1}
                      </span>
                      <MapPin className="w-3.5 h-3.5 text-white/40 group-hover:text-lamp-400 transition-colors" />
                      <span className="text-sm font-medium text-white/85 group-hover:text-lamp-400 transition-colors">
                        {item.roadName}
                      </span>
                    </div>
                    <span
                      className="font-mono font-bold"
                      style={{ color: focusedColor }}
                    >
                      {item.count}
                      <span className="text-[10px] opacity-60 ml-0.5 font-normal">起</span>
                    </span>
                  </div>
                  <div className="relative h-7 rounded-lg bg-white/[0.04] border border-white/[0.06] overflow-hidden group-hover:border-white/15 transition-colors">
                    <div
                      className="absolute inset-y-0 left-0 rounded-lg transition-all duration-700 ease-out group-hover:brightness-110"
                      style={{
                        width: `${item.barWidthPercent}%`,
                        background: `linear-gradient(90deg, ${focusedColor}, ${focusedColor}99)`,
                        boxShadow: `0 0 12px ${focusedColor}55`,
                      }}
                    />
                    <div className="absolute inset-0 flex items-center justify-between px-3 text-[11px] font-medium">
                      <span className="font-mono text-white/80 drop-shadow-sm">
                        {item.count} 起事件
                      </span>
                      <span className="text-white/40 group-hover:text-white/70 transition-colors flex items-center gap-1">
                        查看条形对比
                        <X className="w-3 h-3 rotate-45" />
                      </span>
                    </div>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

interface EmptyStateProps {
  roadNames: string[];
  onSelect: (road: string) => void;
  events: StreetlightEvent[];
}

function EmptyState({ roadNames, onSelect, events }: EmptyStateProps) {
  const roadCounts = useMemo(() => {
    return roadNames
      .map((name) => {
        const stat = getRoadEventCount(events, name);
        return { name, count: stat.total };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [roadNames, events]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
      <div className="relative mb-5">
        <div className="absolute inset-0 rounded-full bg-lamp-400/15 blur-2xl animate-pulse-slow" />
        <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-lamp-400/20 to-orange-500/10 border border-lamp-400/30 flex items-center justify-center">
          <BarChart3 className="w-7 h-7 text-lamp-400" />
        </div>
      </div>
      <h3 className="text-base font-semibold text-white/85 mb-1.5">请选择路段查看对比</h3>
      <p className="text-xs text-white/40 max-w-xs mb-6">
        从左侧清单点击任意路段名称，或在下方快捷选择
      </p>

      <div className="flex flex-wrap justify-center gap-2 max-w-md">
        {roadNames.length > 0 ? (
          roadCounts.map((info) => (
            <button
              key={info.name}
              onClick={() => onSelect(info.name)}
              className="group flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] hover:bg-lamp-400/10 hover:border-lamp-400/40 transition-all duration-300"
            >
              <MapPin className="w-3.5 h-3.5 text-white/40 group-hover:text-lamp-400 transition-colors" />
              <span className="text-xs font-medium text-white/70 group-hover:text-lamp-400 transition-colors">
                {info.name}
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-white/[0.05] text-white/35 group-hover:bg-lamp-400/15 group-hover:text-lamp-400 transition-colors">
                {info.count}
              </span>
            </button>
          ))
        ) : (
          <p className="text-xs text-white/30">暂无路段数据</p>
        )}
      </div>
    </div>
  );
}

interface RoadCompareItem {
  poleId: string;
  faultTime: Date;
  repairMinutes: number;
  barWidthPercent: number;
  isUnrecovered: boolean;
}

function buildRoadCompareDataFromEvents(roadEvents: StreetlightEvent[]): RoadCompareItem[] {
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

function countRoadBucketEvents(
  events: StreetlightEvent[],
  roadName: string,
  bucket: string | null
) {
  const filtered = filterRoadEventsByBucket(events, roadName, bucket as never);
  const recovered = filtered.filter((e) => e.restoreTime != null).length;
  return {
    total: filtered.length,
    recovered,
    unrecovered: filtered.length - recovered,
  };
}

function getRoadAverageMinutesBucket(
  events: StreetlightEvent[],
  roadName: string,
  bucket: string | null
): number | null {
  const filtered = filterRoadEventsByBucket(events, roadName, bucket as never).filter(
    (e) => e.repairMinutes != null
  );
  if (filtered.length === 0) return null;
  const sum = filtered.reduce((acc, e) => acc + (e.repairMinutes ?? 0), 0);
  return Math.round((sum / filtered.length) * 10) / 10;
}
