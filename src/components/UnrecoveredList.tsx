import { useMemo, useState } from 'react';
import { AlertTriangle, MapPin, ChevronRight, Search, Filter } from 'lucide-react';
import { useDashboardStore } from '../store/dashboardStore';
import { filterUnrecoveredByBucket } from '../utils/bucketFilter';
import { BUCKET_DEFS } from '../utils/bucketStats';
import {
  severityLevelForMinutes,
  severityClass,
  getUniqueRoadNames,
} from '../utils/chartLinkage';
import { formatDateTime, formatDuration } from '../utils/csvParser';

export function UnrecoveredList() {
  const { events, selectedRoad, setSelectedRoad, focusedBucket } = useDashboardStore();
  const [filterRoad, setFilterRoad] = useState<string>('');

  const unrecovered = useMemo(
    () => filterUnrecoveredByBucket(events, focusedBucket),
    [events, focusedBucket]
  );
  const roadNames = useMemo(() => getUniqueRoadNames(events), [events]);
  const focusedLabel = focusedBucket ? BUCKET_DEFS[focusedBucket].label : null;

  const filtered = useMemo(() => {
    if (!filterRoad) return unrecovered;
    return unrecovered.filter((e) => e.roadName === filterRoad);
  }, [unrecovered, filterRoad]);

  const handleRowClick = (roadName: string) => {
    setSelectedRoad(selectedRoad === roadName ? null : roadName);
  };

  const bgForMinutes = (m: number): string => {
    if (m >= 120) return 'bg-alert-500/[0.08] hover:bg-alert-500/[0.14]';
    if (m >= 60) return 'bg-orange-400/[0.05] hover:bg-orange-400/[0.10]';
    return 'hover:bg-white/[0.04]';
  };

  return (
    <section className="glass-card flex flex-col h-full min-h-[520px] overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-alert-500/15 border border-alert-500/30 shadow-glow-alert">
            <AlertTriangle className="w-4.5 h-4.5 text-alert-400" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white/90">待恢复故障清单</h2>
            <p className="text-[11px] text-white/40 mt-0.5">
              按已故障时长降序排列，点击路段名查看对比
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {focusedBucket && (
            <span
              className="chip border"
              style={{
                backgroundColor: `${BUCKET_DEFS[focusedBucket].color}18`,
                borderColor: `${BUCKET_DEFS[focusedBucket].color}40`,
                color: BUCKET_DEFS[focusedBucket].color,
              }}
            >
              <Filter className="w-3 h-3" />
              {focusedLabel}
            </span>
          )}
          <span className="chip bg-alert-500/15 border border-alert-500/35 text-alert-400">
            <span className="w-1.5 h-1.5 rounded-full bg-alert-400 animate-pulse" />
            {unrecovered.length} 起待处理
          </span>
        </div>
      </div>

      <div className="px-5 py-3 border-b border-white/[0.05] flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/30" />
          <select
            value={filterRoad}
            onChange={(e) => setFilterRoad(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.08] text-xs text-white/75 focus:outline-none focus:border-lamp-400/40 transition-colors appearance-none cursor-pointer"
          >
            <option value="">全部路段</option>
            {roadNames.map((r) => (
              <option key={r} value={r} className="bg-night-800">
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-16 text-white/35">
            <div className="w-14 h-14 rounded-full bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-3">
              <AlertTriangle className="w-6 h-6 opacity-50" />
            </div>
            <p className="text-sm">
              {focusedBucket ? `「${focusedLabel}」区间内暂无未恢复故障` : '暂无未恢复故障'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-white/[0.04]">
            {filtered.map((ev, idx) => {
              const minutes = ev.elapsedMinutes ?? 0;
              const severity = severityLevelForMinutes(minutes);
              const isSelected = selectedRoad === ev.roadName;
              return (
                <li
                  key={`${ev.poleId}-${idx}`}
                  onClick={() => handleRowClick(ev.roadName)}
                  className={`group cursor-pointer transition-all duration-200 border-l-2 ${
                    isSelected
                      ? 'bg-lamp-400/[0.07] border-lamp-400'
                      : `border-transparent ${bgForMinutes(minutes)}`
                  }`}
                >
                  <div className="flex items-center gap-4 px-5 py-3.5">
                    <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-night-800/80 border border-white/[0.06] flex flex-col items-center justify-center font-mono">
                      <span className="text-[10px] text-white/35 leading-none">LP</span>
                      <span className="text-xs font-bold text-white/75 leading-none mt-1">
                        {ev.poleId.replace(/^LP-?/i, '')}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRowClick(ev.roadName);
                        }}
                        className={`flex items-center gap-1.5 font-medium text-sm transition-colors ${
                          isSelected
                            ? 'text-lamp-400'
                            : 'text-white/85 group-hover:text-lamp-400'
                        }`}
                      >
                        <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                        <span className="truncate">{ev.roadName}</span>
                        <ChevronRight
                          className={`w-3.5 h-3.5 flex-shrink-0 transition-transform ${
                            isSelected ? 'translate-x-0.5 text-lamp-400' : 'opacity-0 group-hover:opacity-100'
                          }`}
                        />
                      </button>
                      <div className="flex items-center gap-3 mt-1.5 text-[11px] text-white/40">
                        <span>报修 {formatDateTime(ev.faultTime)}</span>
                        <span>·</span>
                        <span>已持续 {formatDuration(minutes)}</span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <span
                        className={`chip border ${severityClass(severity)} ${
                          severity >= 3 ? 'animate-pulse-slow' : ''
                        }`}
                      >
                        {severity === 0 && '轻微'}
                        {severity === 1 && '关注'}
                        {severity === 2 && '紧急'}
                        {severity === 3 && '严重超时'}
                      </span>
                      <span className="font-mono text-sm font-bold" style={{
                        color: severity === 3 ? '#FF6B6B' : severity === 2 ? '#F59E0B' : severity === 1 ? '#F9C74F' : '#4ECDC4'
                      }}>
                        {minutes.toLocaleString()}
                        <span className="text-[10px] font-normal ml-0.5 opacity-60">min</span>
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
