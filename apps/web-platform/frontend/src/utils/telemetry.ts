/**
 * AuraCraft Studio — Session Telemetry & Error Collector
 *
 * Captures real client exceptions, promise rejections, API failures, and TTS
 * requests in memory for display in UsagePage and ApiUsageCard.
 */

export type TelemetryEventType = 'error' | 'warning';

export interface TelemetryErrorEvent {
  id: string;
  type: TelemetryEventType;
  title: string;
  source: string;
  timestamp: string;
  count: number;
  stackTrace: string;
}

export interface TelemetrySnapshot {
  errors: TelemetryErrorEvent[];
  sessionRequests: number;
  voiceCounts: Record<string, number>;
}

const state: TelemetrySnapshot = {
  errors: [],
  sessionRequests: 0,
  voiceCounts: {},
};

const listeners = new Set<() => void>();
let initialized = false;

function notify() {
  listeners.forEach((fn) => fn());
}

export function subscribeTelemetry(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getTelemetrySnapshot(): TelemetrySnapshot {
  return {
    errors: [...state.errors],
    sessionRequests: state.sessionRequests,
    voiceCounts: { ...state.voiceCounts },
  };
}

export function recordApiRequest(voiceId?: string) {
  state.sessionRequests += 1;
  if (voiceId) {
    state.voiceCounts[voiceId] = (state.voiceCounts[voiceId] || 0) + 1;
  }
  notify();
}

export function recordTelemetryError(
  title: string,
  source: string,
  stackTrace = '',
  type: TelemetryEventType = 'error'
) {
  const normalizedTitle = title.trim() || 'Unknown runtime error';
  const existing = state.errors.find((item) => item.title === normalizedTitle && item.source === source);
  const now = new Date().toLocaleTimeString();

  if (existing) {
    existing.count += 1;
    existing.timestamp = now;
    if (stackTrace && !existing.stackTrace) {
      existing.stackTrace = stackTrace;
    }
  } else {
    state.errors = [
      {
        id: typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : String(Date.now()),
        type,
        title: normalizedTitle,
        source,
        timestamp: now,
        count: 1,
        stackTrace: stackTrace || `${source}: ${normalizedTitle}`,
      },
      ...state.errors.slice(0, 49),
    ];
  }
  notify();
}

export function clearTelemetryErrors() {
  state.errors = [];
  notify();
}

export function initGlobalTelemetryListeners() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  window.addEventListener('error', (event) => {
    const src = event.filename ? `${event.filename.split('/').pop()}:${event.lineno}` : 'window.onerror';
    recordTelemetryError(event.message || 'Uncaught script error', src, event.error?.stack || '');
  });

  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason instanceof Error ? event.reason.message : String(event.reason || 'Unhandled rejection');
    const stack = event.reason instanceof Error ? event.reason.stack || '' : '';
    recordTelemetryError(reason, 'Promise.unhandledrejection', stack);
  });
}
