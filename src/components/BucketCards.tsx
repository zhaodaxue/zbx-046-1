import { useMemo } from 'react';
import { Clock3, Gauge, Timer, Flame } from 'lucide-react';
import { useDashboardStore } from '../store/dashboardStore';
import {
  computeBucketStats,
  getTotalRecovered,
  getAverageRepairMinutes,
  getMedianRepairMinutes,
  getTotalUnrecovered,
} from '../utils/bucketStats';
import { formatDuration } from '../utils/csvParser';

const ICONS = {
  A: Clock3,
  B: Gauge,
  C: Timer,
  D: Flame,
} as const;

export function BucketCards() {
  const { events } = useDashboardStore();

  const buckets = useMemo(() => computeBucketStats(events), [events]);
  const totalRecovered = useMemo(() => getTotalRecovered(events), [events]);
  const totalUnrecovered = useMemo(() => getTotalUnrecovered(events), [events]);
  const avgMin = useMemo(() => getAverageRepairMinutes(events), [events]);
  const medianMin = useMemo(() => getMedianRepairMinutes(events), [events]);

  return (
    <section className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {buckets.map((bucket) => {
          const Icon = ICONS[bucket.bucketKey];
          return (
            <div
              key={bucket.bucketKey}
              className="glass-card glass-card-hover group relative overflow-hidden p-5"
            >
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
                <div className="text-[11px] text-white/45 uppercase tracking-wider mb-1">
                  {bucket.bucketLabel}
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
            </div>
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
