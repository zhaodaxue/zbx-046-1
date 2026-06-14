import { useMemo } from 'react';
import { BarChart3, MapPin, CheckCircle2, XCircle, X } from 'lucide-react';
import type { StreetlightEvent } from '../types';
import { useDashboardStore } from '../store/dashboardStore';
import {
  buildRoadCompareData,
  getRoadEventCount,
  getRoadAverageMinutes,
  getUniqueRoadNames,
} from '../utils/chartLinkage';
import { formatDateTime, formatDuration } from '../utils/csvParser';

export function RoadCompareChart() {
  const { events, selectedRoad, setSelectedRoad } = useDashboardStore();
  const roadNames = useMemo(() => getUniqueRoadNames(events), [events]);

  const compareData = useMemo(
    () => (selectedRoad ? buildRoadCompareData(events, selectedRoad) : []),
    [events, selectedRoad]
  );

  const roadStats = useMemo(
    () => (selectedRoad ? getRoadEventCount(events, selectedRoad) : null),
    [events, selectedRoad]
  );

  const roadAvg = useMemo(
    () => (selectedRoad ? getRoadAverageMinutes(events, selectedRoad) : null),
    [events, selectedRoad]
  );

  const maxMinutes = useMemo(() => {
    if (compareData.length === 0) return 0;
    return Math.max(...compareData.map((d) => d.repairMinutes));
  }, [compareData]);

  return (
    <section className="glass-card flex flex-col h-full min-h-[520px] overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-lamp-400/15 border border-lamp-400/30 shadow-glow-amber">
            <BarChart3 className="w-4.5 h-4.5 text-lamp-400" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white/90">路段修复对比</h2>
            <p className="text-[11px] text-white/40 mt-0.5">
              条形对比同一内全部事件修复时长
            </p>
          </div>
        </div>
      </div>

      {!selectedRoad ? (
        <EmptyState roadNames={roadNames} onSelect={setSelectedRoad} events={events} />
      ) : (
        <div className="flex flex-col h-full overflow-hidden">
          <div className="px-5 py-3 border-b border-white/[0.05] flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 chip bg-lamp-400/12 border border-lamp-400/35 text-lamp-400">
                <MapPin className="w-3 h-3" />
                <span className="font-medium">{selectedRoad}</span>
              </div>
              {roadStats && (
                <div className="flex items-center gap-2">
                  <span className="chip bg-teal-400/10 border border-teal-400/25 text-teal-400">
                    <CheckCircle2 className="w-3 h-3" />
                    已恢复 {roadStats.recovered}
                  </span>
                  <span className={`chip border ${
                    roadStats.unrecovered > 0
                      ? 'bg-alert-500/12 border-alert-500/30 text-alert-400'
                      : 'bg-white/[0.04] border-white/[0.08] text-white/45'
                  }`}>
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
                  <span className="font-mono font-bold text-lamp-400">
                    {formatDuration(roadAvg)}
                  </span>
                </div>
              )}
              <button
                onClick={() => setSelectedRoad(null)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] bg-white/[0.04] border border-white/[0.08] text-white/60 hover:text-white hover:bg-white/[0.08] hover:border-white/20 transition-all"
              >
                <X className="w-3 h-3" />
                清除选择
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4">
            {compareData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-white/35 text-sm">
                该路段暂无历史事件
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
                              item.isUnrecovered ? 'rgba(255,107,107,0.35)' : isLong ? 'rgba(245,158,11,0.3)' : 'rgba(78,205,196,0.3)'
                            }`,
                          }}
                        />
                        <div className="absolute inset-0 flex items-center px-3 text-[11px] font-mono font-medium text-white/80 drop-shadow-sm">
                          <span className="truncate">
                            {formatDuration(item.repairMinutes)}
                          </span>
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
          roadNames.slice(0, 8).map((name) => {
            const info = roadCounts.find((r) => r.name === name);
            return (
              <button
                key={name}
                onClick={() => onSelect(name)}
                className="group flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] hover:bg-lamp-400/10 hover:border-lamp-400/40 hover:shadow-glow-amber/40 transition-all duration-300"
              >
                <MapPin className="w-3.5 h-3.5 text-white/40 group-hover:text-lamp-400 transition-colors" />
                <span className="text-xs font-medium text-white/70 group-hover:text-lamp-400 transition-colors">
                  {name}
                </span>
                {info && (
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-white/[0.05] text-white/35 group-hover:bg-lamp-400/15 group-hover:text-lamp-400 transition-colors">
                    {info.count}
                  </span>
                )}
              </button>
            );
          })
        ) : (
          <p className="text-xs text-white/30">暂无路段数据</p>
        )}
      </div>
    </div>
  );
}
