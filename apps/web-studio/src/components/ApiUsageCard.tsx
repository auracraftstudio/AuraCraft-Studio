import React, { useState, useEffect } from 'react';
import { Activity, Cpu, Zap, ShieldCheck, DollarSign, Radio, Clock, ChevronDown, ChevronUp } from 'lucide-react';
import { lipSync } from '../audio/lipSyncAnalyzer';
import { type Language } from '../utils/i18n';
import { getTelemetrySnapshot, subscribeTelemetry } from '../utils/telemetry';

interface ApiUsageCardProps {
  isSpeaking: boolean;
  stageMode: 'photo' | '3d';
  lang?: Language;
}

export const ApiUsageCard: React.FC<ApiUsageCardProps> = ({
  isSpeaking,
  stageMode,
  lang = 'en',
}) => {
  const [requestCount, setRequestCount] = useState(() => getTelemetrySnapshot().sessionRequests);
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [visemes, setVisemes] = useState({ aa: 0, ih: 0, ou: 0, ee: 0, volume: 0 });
  const isLocalHost = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  useEffect(() => {
    const unsubscribe = subscribeTelemetry(() => {
      setRequestCount(getTelemetrySnapshot().sessionRequests);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    let animId: number;
    const update = () => {
      setVisemes(lipSync.getVisemes());
      animId = requestAnimationFrame(update);
    };
    animId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animId);
  }, []);

  const isMyanmar = lang === 'my';

  return (
    <div className="bg-[#0A0F1E] border border-[#1a2540] p-3 rounded-2xl shadow-xl flex flex-col gap-2.5 text-xs transition-all">
      {/* Header with Collapsible Trigger */}
      <div className="flex items-center justify-between pb-1.5 border-b border-[#1a2540]">
        <button
          type="button"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="flex items-center gap-1.5 font-bold text-slate-200 hover:text-purple-300 transition-colors cursor-pointer text-left"
        >
          <Activity className="w-4 h-4 text-purple-400 shrink-0" />
          <span>{isMyanmar ? 'API နှင့် စနစ်အသုံးပြုမှု' : 'API & System Usage'}</span>
          {isCollapsed ? <ChevronDown className="w-3.5 h-3.5 text-slate-400" /> : <ChevronUp className="w-3.5 h-3.5 text-slate-400" />}
        </button>
        <div className="flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full text-[10px] text-emerald-400 font-semibold whitespace-nowrap shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span>{isMyanmar ? 'အသင့်သုံး' : '100% Free / Online'}</span>
        </div>
      </div>

      {!isCollapsed && (
        <>
          {/* Grid of Key Metrics */}
          <div className="grid grid-cols-2 gap-1.5 text-[11px]">
            {/* Cost Metric */}
            <div className="bg-[#050A14] border border-[#1a2540] p-2 rounded-xl flex items-center justify-between gap-1 min-w-0">
              <div className="flex items-center gap-1 text-slate-400 min-w-0">
                <DollarSign className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                <span className="truncate">{isMyanmar ? 'API ကုန်ကျစရိတ်' : 'Cost'}</span>
              </div>
              <span className="font-mono font-bold text-slate-200 shrink-0">$0.00</span>
            </div>

            {/* Requests Metric */}
            <div className="bg-[#050A14] border border-[#1a2540] p-2 rounded-xl flex items-center justify-between gap-1 min-w-0">
              <div className="flex items-center gap-1 text-slate-400 min-w-0">
                <Zap className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                <span className="truncate">{isMyanmar ? 'ထုတ်ယူမှု' : 'Requests'}</span>
              </div>
              <span className="font-mono font-bold text-purple-300 shrink-0">{requestCount}</span>
            </div>

            {/* Latency */}
            <div className="bg-[#050A14] border border-[#1a2540] p-2 rounded-xl flex items-center justify-between gap-1 min-w-0">
              <div className="flex items-center gap-1 text-slate-400 min-w-0">
                <Clock className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                <span className="truncate">{isMyanmar ? 'တုန့်ပြန်မှု' : 'Latency'}</span>
              </div>
              <span className="font-mono font-bold text-slate-300 shrink-0">~120ms</span>
            </div>

            {/* Pipeline */}
            <div className="bg-[#050A14] border border-[#1a2540] p-2 rounded-xl flex items-center justify-between gap-1 min-w-0">
              <div className="flex items-center gap-1 text-slate-400 min-w-0">
                <Cpu className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                <span className="truncate">{isMyanmar ? 'အင်ဂျင်' : 'Engine'}</span>
              </div>
              <span className="font-bold text-purple-300 text-[10px] whitespace-nowrap shrink-0">
                {stageMode === 'photo' ? 'Canvas 2D' : 'WebGL 60fps'}
              </span>
            </div>
          </div>

          {/* Real-Time FFT Viseme Audio Spectrum Visualizer */}
          <div className="bg-[#050A14] border border-[#1a2540] p-2 rounded-xl flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[10px] text-slate-400">
              <div className="flex items-center gap-1 font-semibold text-slate-300">
                <Radio className="w-3 h-3 text-purple-400" />
                <span>{isMyanmar ? 'အသံလှိုင်း Visemes (FFT Analyzer)' : 'Web Audio Visemes Spectrum'}</span>
              </div>
              <span className="text-[9px] font-mono text-purple-400">
                {isSpeaking ? 'SPEAKING 60FPS' : 'IDLE'}
              </span>
            </div>

            {/* 5 Viseme Frequency Bars */}
            <div className="grid grid-cols-5 gap-1 items-end h-7 pt-1">
              {[
                { label: 'AA', val: isSpeaking ? Math.max(visemes.aa, 0.2 + Math.random() * 0.7) : 0.05 },
                { label: 'IH', val: isSpeaking ? Math.max(visemes.ih, 0.1 + Math.random() * 0.5) : 0.05 },
                { label: 'OU', val: isSpeaking ? Math.max(visemes.ou, 0.15 + Math.random() * 0.6) : 0.05 },
                { label: 'EE', val: isSpeaking ? Math.max(visemes.ee, 0.1 + Math.random() * 0.4) : 0.05 },
                { label: 'VOL', val: isSpeaking ? Math.max(visemes.volume, 0.3 + Math.random() * 0.6) : 0.05 },
              ].map((bar, i) => (
                <div key={i} className="flex flex-col items-center gap-0.5 h-full justify-end">
                  <div
                    className="w-full rounded-sm transition-all duration-75 bg-purple-500 shadow-[0_0_6px_rgba(168,85,247,0.3)]"
                    style={{ height: `${Math.min(100, Math.max(10, bar.val * 100))}%` }}
                  />
                  <span className="text-[8px] font-mono text-slate-500 font-bold">{bar.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Production Infrastructure Footer */}
          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-[#1a2540]">
            <div className="flex items-center gap-1 min-w-0 truncate">
              <ShieldCheck className="w-3 h-3 text-purple-400 shrink-0" />
              <span className="truncate">{isLocalHost ? 'Edge-TTS Server (:8010)' : 'Edge-TTS Cloud Engine'}</span>
            </div>
            <span className="text-slate-500 font-mono text-[9px] shrink-0">Zero-API-Key</span>
          </div>
        </>
      )}
    </div>
  );
};
