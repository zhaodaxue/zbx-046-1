import { useEffect, useState } from 'react';
import { Lamp, RefreshCw, Clock, Activity, Wifi, AlertTriangle } from 'lucide-react';
import { useDashboardStore } from '../store/dashboardStore';

function formatClock(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function Header() {
  const { lastUpdated, error, loadData, events, autoRefreshEnabled } = useDashboardStore();
  const [now, setNow] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setTimeout(() => setRefreshing(false), 600);
  };

  return (
    <header className="relative z-10 flex items-center justify-between px-8 py-5 border-b border-white/[0.06]">
      <div className="flex items-center gap-4">
        <div className="relative flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-lamp-400/20 to-orange-500/10 border border-lamp-400/30 shadow-glow-amber animate-breathe">
          <Lamp className="w-6 h-6 text-lamp-400 drop-shadow-[0_0_8px_rgba(249,199,79,0.6)]" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-wide text-white/95">
            市政路灯修复时长看板
          </h1>
          <p className="text-xs text-white/45 mt-0.5 flex items-center gap-2">
            <Activity className="w-3 h-3 text-teal-400" />
            实时监控 · Streetlight Repair Duration Dashboard
          </p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden md:flex items-center gap-3">
          <div className="flex items-center gap-2 chip bg-white/[0.05] border border-white/[0.08] text-white/60">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
            事件总数 <span className="font-mono text-lamp-400">{events.length}</span>
          </div>
          <div
            className={`chip border transition-all ${
              autoRefreshEnabled
                ? 'bg-teal-400/10 border-teal-400/30 text-teal-400'
                : 'bg-white/[0.04] border-white/[0.08] text-white/35'
            }`}
          >
            <Wifi className="w-3 h-3" />
            {autoRefreshEnabled ? '自动刷新已开启' : '自动刷新已停止'}
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm font-mono text-white/70">
          <Clock className="w-4 h-4 text-teal-400/80" />
          <span>{formatClock(now)}</span>
        </div>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="group relative flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-br from-lamp-400/15 to-orange-500/10 border border-lamp-400/25 text-lamp-400 text-sm font-medium transition-all duration-300 hover:border-lamp-400/50 hover:shadow-glow-amber disabled:opacity-50"
        >
          <RefreshCw
            className={`w-4 h-4 transition-transform ${refreshing ? 'animate-spin' : 'group-hover:rotate-180 duration-500'}`}
          />
          刷新数据
          {lastUpdated && (
            <span className="hidden lg:inline text-[10px] text-white/35 ml-1">
              {`上次 ${lastUpdated.getHours()}:${String(lastUpdated.getMinutes()).padStart(2, '0')}`}
            </span>
          )}
        </button>

        {error && events.length > 0 && (
          <div
            className="flex items-center gap-1.5 chip bg-alert-500/15 border border-alert-500/40 text-alert-400"
            title={error}
          >
            <AlertTriangle className="w-3 h-3" />
            <span className="hidden sm:inline">刷新异常</span>
          </div>
        )}
      </div>
    </header>
  );
}
