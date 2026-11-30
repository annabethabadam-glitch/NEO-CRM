import React from 'react';
import { Sparkles, CheckCircle2, Crown, Info, X, Zap } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { formatUSD } from '../utils/format';

export const DynamicIsland: React.FC = () => {
  const { toast, dismissToast, openPipelineValue, automations } = useCrm();
  const activeRulesCount = automations.filter((a) => a.enabled).length;

  const toneIcon = () => {
    if (!toast) return <Zap className="h-3.5 w-3.5 text-sky-400" />;
    switch (toast.tone) {
      case 'automation':
        return <Sparkles className="h-4 w-4 text-violet-300 animate-pulse" />;
      case 'vip':
        return <Crown className="h-4 w-4 text-amber-300" />;
      case 'success':
        return <CheckCircle2 className="h-4 w-4 text-emerald-300" />;
      default:
        return <Info className="h-4 w-4 text-sky-300" />;
    }
  };

  const toneRing =
    toast?.tone === 'vip'
      ? 'ring-1 ring-amber-400/50'
      : toast?.tone === 'automation'
      ? 'ring-1 ring-violet-400/50'
      : toast?.tone === 'success'
      ? 'ring-1 ring-emerald-400/50'
      : 'ring-1 ring-white/15';

  return (
    <div className="pointer-events-none fixed top-3 left-0 right-0 z-50 flex justify-center px-3">
      <div
        className={`pointer-events-auto flex items-center gap-3 rounded-full bg-slate-950/88 px-4 py-2 text-white shadow-[0_14px_36px_rgba(0,0,0,0.48)] backdrop-blur-2xl transition-all duration-300 ${
          toast ? `max-w-md w-full sm:w-auto px-4 py-2.5 ${toneRing}` : 'border border-white/15'
        }`}
      >
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10">
          {toneIcon()}
        </div>

        {toast ? (
          <>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold tracking-tight text-white">
                {toast.title}
              </p>
              <p className="truncate text-[11px] text-slate-300">{toast.subtitle}</p>
            </div>
            <button
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2.5 text-xs">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            <span className="font-medium tracking-tight text-slate-200">
              Pipeline <span className="tabular-nums font-semibold text-white">{formatUSD(openPipelineValue)}</span>
            </span>
            <span className="text-white/25">•</span>
            <span className="text-slate-300">
              <span className="font-semibold text-sky-300">{activeRulesCount}</span> Automations Live
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
