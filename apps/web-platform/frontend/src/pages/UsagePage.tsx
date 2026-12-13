import React, { useState, useEffect, useCallback } from 'react';
import {
  BarChart3,
  TrendingUp,
  KeyRound,
  AlertCircle,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Cpu,
  Activity,
  Server,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { API_BASE_URL, API_ENDPOINTS, authenticatedFetch } from '../config/api';
import {
  getTelemetrySnapshot,
  subscribeTelemetry,
  clearTelemetryErrors,
  type TelemetryErrorEvent,
  type TelemetrySnapshot,
} from '../utils/telemetry';

interface BackendProviderStat {
  configured: boolean;
  status: string;
  calls_today: number;
  errors_today: number;
  last_used: string | null;
  tier: string;
}

interface BackendUsagePayload {
  project: string;
  date: string;
  total_calls_today: number;
  active_chains?: {
    chat?: string[];
    tts?: string[];
    image?: string[];
  };
  providers: Record<string, BackendProviderStat>;
}

export function UsagePage() {
  const [expandedErrorId, setExpandedErrorId] = useState<string | null>(null);
  const [errorFilter, setErrorFilter] = useState<'all' | 'error' | 'warning'>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [snapshot, setSnapshot] = useState<TelemetrySnapshot>(() => getTelemetrySnapshot());
  const [backendUsage, setBackendUsage] = useState<BackendUsagePayload | null>(null);
  const [readiness, setReadiness] = useState<{ status: string; tts?: string } | null>(null);
  const [backendError, setBackendError] = useState<string | null>(null);

  useEffect(() => {
    return subscribeTelemetry(() => {
      setSnapshot(getTelemetrySnapshot());
    });
  }, []);

  const loadBackendStats = useCallback(async () => {
    setBackendError(null);
    try {
      const [usageRes, readyRes] = await Promise.all([
        authenticatedFetch(API_ENDPOINTS.aiUsage),
        authenticatedFetch(`${API_BASE_URL}/ready`).catch(() => null),
      ]);
      if (!usageRes.ok) throw new Error(`Backend telemetry HTTP ${usageRes.status}`);
      setBackendUsage((await usageRes.json()) as BackendUsagePayload);
      if (readyRes?.ok) {
        setReadiness((await readyRes.json()) as { status: string; tts?: string });
      } else {
        setReadiness(null);
      }
    } catch (err) {
      setBackendUsage(null);
      setBackendError(err instanceof Error ? err.message : 'Unable to fetch backend telemetry');
    }
  }, []);

  useEffect(() => {
    void loadBackendStats();
  }, [loadBackendStats]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadBackendStats();
    setIsRefreshing(false);
  };

  const filteredErrors = snapshot.errors.filter((e: TelemetryErrorEvent) => {
    if (errorFilter === 'all') return true;
    return e.type === errorFilter;
  });

  const providerEntries = Object.entries(backendUsage?.providers || {});
  const activeProvidersCount = providerEntries.filter(([, p]) => p.configured && p.status === 'active').length;
  const totalBackendCalls = backendUsage?.total_calls_today ?? 0;
  const voiceEntries = Object.entries(snapshot.voiceCounts);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#050A14] text-slate-100 overflow-y-auto">
      <div className="h-14 border-b border-[#1a2540] bg-[#0A0F1E]/95 px-6 flex items-center justify-between flex-shrink-0 sticky top-0 z-30 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-100">Live Free-Tier Usage &amp; Error Telemetry</h1>
            <p className="text-[11px] text-slate-400">
              Real-time status for Gemini Free, Edge-TTS Neural Voices, Pollinations, and client error boundary
            </p>
          </div>
        </div>

        <button
          onClick={() => void handleRefresh()}
          disabled={isRefreshing}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1a2540] bg-[#0f1628] hover:bg-[#152038] text-slate-300 hover:text-white text-xs font-medium transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-purple-400 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>{isRefreshing ? 'Refreshing...' : 'Refresh Telemetry'}</span>
        </button>
      </div>

      <div className="p-6 space-y-6 max-w-7xl mx-auto w-full">
        {backendError && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{backendError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#0A0F1E] border border-[#1a2540] rounded-xl p-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Invocations Recorded</span>
              <Activity className="w-4 h-4 text-purple-400" />
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-100 tracking-tight">
              {totalBackendCalls + snapshot.sessionRequests}{' '}
              <span className="text-xs font-normal text-slate-400">
                ({totalBackendCalls} server · {snapshot.sessionRequests} session)
              </span>
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>$0.00 Free-Tier Runtime</span>
            </div>
          </div>

          <div className="bg-[#0A0F1E] border border-[#1a2540] rounded-xl p-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Active Free Providers</span>
              <Cpu className="w-4 h-4 text-purple-400" />
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-100 tracking-tight">
              {activeProvidersCount}{' '}
              <span className="text-xs font-normal text-slate-400">/ {providerEntries.length || '—'} checked</span>
            </div>
            <div className="mt-2 text-xs text-purple-300">
              Edge-TTS: {readiness?.tts === 'available' ? 'Verified Online' : 'Checked via /ready'}
            </div>
          </div>

          <div className="bg-[#0A0F1E] border border-[#1a2540] rounded-xl p-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Client Error Events</span>
              <Server className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-100 tracking-tight">
              {snapshot.errors.length}{' '}
              <span className="text-xs font-normal text-slate-400">recorded in session</span>
            </div>
            <div className="mt-2 text-xs text-slate-400">Zero fabricated SLA metrics</div>
          </div>
        </div>

        <div className="bg-[#0A0F1E] border border-[#1a2540] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#1a2540] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                <KeyRound className="w-3.5 h-3.5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-100">Backend Free-Tier Providers (/api/ai/usage)</h2>
                <p className="text-[11px] text-slate-400">Credentials stay server-side; zero secrets sent to browser</p>
              </div>
            </div>
            <span className="text-[11px] font-mono text-purple-300 bg-purple-500/10 border border-purple-500/20 px-2.5 py-1 rounded-lg">
              {activeProvidersCount} Active
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#070b16] text-slate-400 uppercase text-[10px] tracking-wider border-b border-[#1a2540]">
                <tr>
                  <th className="py-3 px-5 font-semibold">Provider</th>
                  <th className="py-3 px-5 font-semibold">Plan / Tier</th>
                  <th className="py-3 px-5 font-semibold">Status</th>
                  <th className="py-3 px-5 font-semibold">Calls Today</th>
                  <th className="py-3 px-5 font-semibold">Last Used</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1a2540]/60">
                {providerEntries.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 px-5 text-center text-slate-500">
                      No backend telemetry loaded yet.
                    </td>
                  </tr>
                ) : (
                  providerEntries.map(([name, stat]) => (
                    <tr key={name} className="hover:bg-[#0f1628]/60 transition-colors">
                      <td className="py-3 px-5 font-mono font-semibold text-slate-200 uppercase">{name}</td>
                      <td className="py-3 px-5 text-slate-400">{stat.tier}</td>
                      <td className="py-3 px-5">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                            stat.status === 'active'
                              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                              : 'bg-slate-800 border-slate-700 text-slate-400'
                          }`}
                        >
                          {stat.status}
                        </span>
                      </td>
                      <td className="py-3 px-5 font-mono text-slate-300">{stat.calls_today}</td>
                      <td className="py-3 px-5 text-slate-500 font-mono text-[11px]">{stat.last_used || '—'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-[#0A0F1E] border border-[#1a2540] rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold text-slate-100 uppercase tracking-wider">Session TTS Voice Breakdown</h3>
            <span className="text-[11px] text-slate-400 font-mono">{snapshot.sessionRequests} session request(s)</span>
          </div>
          {voiceEntries.length === 0 ? (
            <p className="text-xs text-slate-500">
              No voice synthesis requests triggered in this browser session yet. Test a voice in Studio or Voice Lab to see real metrics here.
            </p>
          ) : (
            <div className="space-y-2.5">
              {voiceEntries.map(([voice, count]) => {
                const pct = snapshot.sessionRequests > 0 ? Math.round((count / snapshot.sessionRequests) * 100) : 0;
                return (
                  <div key={voice} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-mono text-slate-200">{voice}</span>
                      <span className="font-mono text-purple-300">{count} ({pct}%)</span>
                    </div>
                    <div className="w-full bg-[#152038] h-2 rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-purple-500" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-[#0A0F1E] border border-[#1a2540] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#1a2540] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
                <AlertCircle className="w-3.5 h-3.5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-100">Live Client &amp; API Error Tracker</h2>
                <p className="text-[11px] text-slate-400">Captured from runtime fetch/window errors</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {snapshot.errors.length > 0 && (
                <button
                  type="button"
                  onClick={clearTelemetryErrors}
                  className="text-[11px] text-slate-400 hover:text-white px-2 py-1 border border-[#1a2540] rounded"
                >
                  Clear
                </button>
              )}
              <div className="flex items-center gap-1 bg-[#050A14] border border-[#1a2540] p-1 rounded-lg text-xs">
                {(['all', 'error', 'warning'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setErrorFilter(tab)}
                    className={`px-2.5 py-0.5 rounded text-[11px] capitalize font-medium transition-colors ${
                      errorFilter === tab ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="divide-y divide-[#1a2540]/60">
            {filteredErrors.length === 0 ? (
              <div className="p-8 text-center flex flex-col items-center justify-center gap-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                <span className="text-sm font-semibold text-slate-200">No Session Errors Recorded</span>
                <span className="text-xs text-slate-400">Runtime exceptions and failed API calls appear here automatically.</span>
              </div>
            ) : (
              filteredErrors.map((err) => {
                const isExpanded = expandedErrorId === err.id;
                return (
                  <div key={err.id} className="p-4 hover:bg-[#0f1628]/40 transition-colors">
                    <div
                      className="flex items-start justify-between gap-4 cursor-pointer"
                      onClick={() => setExpandedErrorId(isExpanded ? null : err.id)}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        {err.type === 'error' ? (
                          <XCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-100 truncate">{err.title}</div>
                          <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                            <span className="font-mono text-purple-300">{err.source}</span>
                            <span>•</span>
                            <span>{err.timestamp}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 flex-shrink-0">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/10 border border-rose-500/20 text-rose-300 font-semibold">
                          {err.count}x
                        </span>
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-3 pt-3 border-t border-[#1a2540]/60">
                        <pre className="bg-[#050A14] border border-[#1a2540] rounded-lg p-3 text-[11px] font-mono text-slate-300 overflow-x-auto whitespace-pre-wrap leading-relaxed">
                          {err.stackTrace}
                        </pre>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
