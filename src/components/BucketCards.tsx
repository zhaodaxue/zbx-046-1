import { useMemo } from 'react';
import { Clock3, Gauge, Timer, Flame, X, Target } from 'lucide-react';
import { useDashboardStore } from '../store/dashboardStore';
import type { BucketKey } from '../types';
import {
  computeBucketStats,
  getTotalRecovered,
  getAverageRepairMinutes,
  getMedianRepairMinutes,
  getTotalUnrecovered,
  BUCKET_DEFS,
} from '../utils/bucketStats';
import { formatDuration } from '../utils/csvParser';

const ICONS = {
  A: Clock3,
  B: Gauge,
  C: Timer,
  D: Flame,
} as const;

export function BucketCards() {
  const { events, focusedBucket, toggleFocusBucket, clearFocusBucket } =
    useDashboardStore();

  const buckets = useMemo(() => computeBucketStats(events), [events]);
  const totalRecovered = useMemo(() => getTotalRecovered(events), [events]);
  const totalUnrecovered = useMemo(() => getTotalUnrecovered(events), [events]);
  const avgMin = useMemo(() => getAverageRepairMinutes(events), [events]);
  const medianMin = useMemo(() => getMedianRepairMinutes(events), [events]);

  const focusedLabel = focusedBucket ? BUCKET_DEFS[focusedBucket].label : null;

  return (
    <section className="space-y-5">
      {focusedBucket && (
        <div className="flex items-center justify-between gap-4 px-4 py-3 rounded-xl bg-lamp-400/10 border border-lamp-400/30">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-lamp-400/20 border border-lamp-400/40">
              <Target className="w-4 h-4 text-lamp-400" />
            </div>
            <div>
              <div className="text-sm font-semibold text-lamp-400">
                区间聚焦已激活：{focusedLabel}
              </div>
              <div className="text-[11px] text-white/45 mt-0.5">
                未恢复清单与右侧对比仅显示该区间内数据
              </div>
            </div>
          </div>
          <button
            onClick={clearFocusBucket}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.1] text-white/70 text-xs hover:bg-white/[0.08] hover:text-white hover:border-white/20 transition-all"
          >
            <X className="w-3.5 h-3.5" />
            清除聚焦
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {buckets.map((bucket) => {
          const Icon = ICONS[bucket.bucketKey];
          const isFocused = focusedBucket === bucket.bucketKey;
          const isDimmed = focusedBucket != null && !isFocused;
          return (
            <button
              type="button"
              key={bucket.bucketKey}
              onClick={() => toggleFocusBucket(bucket.bucketKey as BucketKey)}
              className={`glass-card glass-card-hover group relative overflow-hidden p-5 text-left transition-all duration-300 cursor-pointer ${
                isFocused
                  ? 'scale-[1.01] shadow-lg'
                  : isDimmed
                    ? 'opacity-50 saturate-50'
                    : ''
              }`}
              style={
                isFocused
                  ? {
                      boxShadow: `0 0 30px ${bucket.color}35, 0 0 0 2px ${bucket.color}80`,
                    }
                  : undefined
              }
            >
              {isFocused && (
                <div
                  className="absolute inset-0 rounded-2xl pointer-events-none"
                  style={{
                    boxShadow: `inset 0 0 0 2px ${bucket.color}70`,
                    backgroundColor: `${bucket.color}08`,
                  }}
                />
              )}
              <div
                className="absolute -right-8 -top-8 w-28 h-28 rounded-full blur-2xl opacity-20 group-hover:opacity-40 transition-opacity"
                style={{ backgroundColor: bucket.color }}
              />
              <div className="relative flex items-start justify-between">
                <div
                  className="flex items-center justify-center w-10 h-10 rounded-xl border"
                  style={{
                    backgroundColor: `${bucket.color}15`,
                    borderColor: `${bucket.color}35`,
                  }}
                >
                  <Icon className="w-5 h-5" style={{ color: bucket.color }} />
                </div>
                <span
                  className="font-mono text-xs px-2 py-0.5 rounded-md"
                  style={{
                    backgroundColor: `${bucket.color}18`,
                    color: bucket.color,
                  }}
                >
                  {bucket.percentage.toFixed(1)}%
                </span>
              </div>

              <div className="relative mt-4">
                <div className="text-[11px] text-white/45 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  {bucket.bucketLabel}
                  {isFocused && (
                    <span
                      className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest"
                      style={{ backgroundColor: `${bucket.color}20`, color: bucket.color }}
                    >
                      聚焦中
                    </span>
                  )}
                </div>
                <div className="flex items-baseline gap-2">
                  <span
                    className="text-3xl font-black font-mono tracking-tight"
                    style={{ color: bucket.color }}
                  >
                    {bucket.count}
                  </span>
                  <span className="text-xs text-white/35">起</span>
                </div>
              </div>

              <div className="relative mt-4 bar-track">
                <div
                  className={`bar-fill bg-gradient-to-r ${bucket.gradientFrom} ${bucket.gradientTo}`}
                  style={{ width: `${bucket.percentage}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatTile
          label="已恢复事件"
          value={totalRecovered.toString()}
          unit="起"
          accent="#4ECDC4"
        />
        <StatTile
          label="未恢复"
          value={totalUnrecovered.toString()}
          unit="起"
          accent="#FF6B6B"
          pulse={totalUnrecovered > 0}
        />
        <StatTile
          label="平均修复时长"
          value={avgMin != null ? avgMin.toFixed(1) : '--'}
          unit="分钟"
          accent="#F9C74F"
        />
        <StatTile
          label="中位修复时长"
          value={medianMin != null ? formatDuration(medianMin) : '--'}
          unit=""
          accent="#60A5FA"
        />
      </div>
    </section>
  );
}

interface StatTileProps {
  label: string;
  value: string;
  unit: string;
  accent: string;
  pulse?: boolean;
}

function StatTile({ label, value, unit, accent, pulse }: StatTileProps) {
  return (
    <div className="glass-card p-3.5 relative overflow-hidden">
      <div className="text-[10px] text-white/40 uppercase tracking-wider">{label}</div>
      <div className="mt-1.5 flex items-baseline gap-1.5">
        <span
          className={`text-xl font-bold font-mono ${pulse ? 'animate-pulse-slow' : ''}`}
          style={{ color: accent }}
        >
          {value}
        </span>
        {unit && <span className="text-[11px] text-white/40">{unit}</span>}
      </div>
      <div
        className="absolute right-0 bottom-0 w-16 h-16 rounded-full blur-3xl opacity-10"
        style={{ backgroundColor: accent }}
      />
    </div>
  );
}
