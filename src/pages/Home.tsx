import { useEffect } from 'react';
import { Loader2, Info } from 'lucide-react';
import { Header } from '../components/Header';
import { BucketCards } from '../components/BucketCards';
import { UnrecoveredList } from '../components/UnrecoveredList';
import { RoadCompareChart } from '../components/RoadCompareChart';
import { useDashboardStore } from '../store/dashboardStore';

export default function Home() {
  const {
    loading,
    error,
    loadData,
    events,
    enableAutoRefresh,
    disableAutoRefresh,
    focusAutoClearedRoadReason,
    clearFocusAutoClearedReason,
  } = useDashboardStore();

  useEffect(() => {
    loadData();
    enableAutoRefresh();
    return () => disableAutoRefresh();
  }, [loadData, enableAutoRefresh, disableAutoRefresh]);

  useEffect(() => {
    if (!focusAutoClearedRoadReason) return;
    const timer = setTimeout(() => clearFocusAutoClearedReason(), 3000);
    return () => clearTimeout(timer);
  }, [focusAutoClearedRoadReason, clearFocusAutoClearedReason]);

  const hasData = events.length > 0;

  return (
    <div className="relative min-h-screen flex flex-col">
      <Header />

      <main className="relative z-10 flex-1 px-6 lg:px-8 py-6">
        <FocusToast
          visible={!!focusAutoClearedRoadReason}
          message={focusAutoClearedRoadReason ?? ''}
        />
        {loading && !hasData ? (
          <LoadingState />
        ) : error && !hasData ? (
          <ErrorState error={error} onRetry={() => loadData()} />
        ) : (
          <>
            {error && hasData && (
              <div className="max-w-[1800px] mx-auto mb-4 flex items-center gap-3 px-4 py-2.5 rounded-xl bg-alert-500/10 border border-alert-500/30 text-alert-400 text-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-alert-400 animate-pulse" />
                <span className="font-medium">后台刷新失败：{error}</span>
                <span className="text-white/40">· 当前显示为旧数据，点击「刷新数据」可重试</span>
              </div>
            )}
            <div className="space-y-6 max-w-[1800px] mx-auto">
              <BucketCards />

              <div className="grid grid-cols-1 xl:grid-cols-5 gap-6" style={{ minHeight: '560px' }}>
                <div className="xl:col-span-2 xl:max-h-[calc(100vh-360px)]">
                  <UnrecoveredList />
                </div>
                <div className="xl:col-span-3 xl:max-h-[calc(100vh-360px)]">
                  <RoadCompareChart />
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      <footer className="relative z-10 px-8 py-4 border-t border-white/[0.05] flex items-center justify-between text-[11px] text-white/30">
        <span>市政运维管理中心 · Streetlight Ops Dashboard</span>
        <span>数据来源：Docker 内置 CSV · 分钟级精度</span>
      </footer>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center py-32">
      <div className="relative mb-6">
        <div className="absolute inset-0 rounded-full bg-lamp-400/20 blur-xl animate-pulse" />
        <Loader2 className="relative w-12 h-12 text-lamp-400 animate-spin" />
      </div>
      <p className="text-sm text-white/60 font-medium mb-1">正在加载路灯数据…</p>
      <p className="text-xs text-white/35">正在解析 CSV 并计算修复时长</p>
    </div>
  );
}

interface ErrorStateProps {
  error: string;
  onRetry: () => void;
}

function ErrorState({ error, onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-32">
      <div className="w-16 h-16 rounded-2xl bg-alert-500/10 border border-alert-500/30 flex items-center justify-center mb-5">
        <span className="text-3xl">⚠️</span>
      </div>
      <h3 className="text-lg font-semibold text-white/85 mb-2">数据加载失败</h3>
      <p className="text-sm text-white/45 max-w-sm text-center mb-5">{error}</p>
      <button
        onClick={onRetry}
        className="px-5 py-2.5 rounded-xl bg-gradient-to-br from-lamp-400/20 to-orange-500/15 border border-lamp-400/40 text-lamp-400 text-sm font-medium hover:shadow-glow-amber transition-all"
      >
        重新加载
      </button>
    </div>
  );
}

interface FocusToastProps {
  visible: boolean;
  message: string;
}

function FocusToast({ visible, message }: FocusToastProps) {
  if (!visible) return null;
  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-[slideDown_0.25s_ease-out]">
      <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-night-800/95 border border-lamp-400/35 shadow-[0_8px_30px_rgba(0,0,0,0.5)] backdrop-blur-md">
        <div className="flex items-center justify-center w-6 h-6 rounded-md bg-lamp-400/15 border border-lamp-400/30">
          <Info className="w-3.5 h-3.5 text-lamp-400" />
        </div>
        <span className="text-xs font-medium text-white/85">{message}</span>
      </div>
    </div>
  );
}
