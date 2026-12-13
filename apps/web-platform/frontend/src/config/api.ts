// AuraCraft Studio — Shared API configuration
// Uses VITE_API_URL env var when deployed; falls back to live Render production or localhost for development

const EDGE_GATEWAY_URL = 'https://auracraft-studio-edge.auracraftstudio.workers.dev';
const rawBase = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '') || '';
const sanitizedBase = rawBase.replace('auracraft-backend.onrender.com', 'auracraft-studio-edge.auracraftstudio.workers.dev').replace('auracraft-backend-dt1u.onrender.com', 'auracraft-studio-edge.auracraftstudio.workers.dev');

export const API_BASE_URL =
  (sanitizedBase && sanitizedBase !== 'http://localhost:8010')
    ? sanitizedBase
    : (import.meta.env.PROD ? EDGE_GATEWAY_URL : (sanitizedBase || 'http://localhost:8010'));

export const API_ENDPOINTS = {
  tts:         `${API_BASE_URL}/api/tts/synthesize`,
  voices:      `${API_BASE_URL}/api/tts/voices`,
  health:      `${API_BASE_URL}/health`,
  characters:  `${API_BASE_URL}/api/characters`,
  renderPlan:      `${API_BASE_URL}/api/avatar-video/render-plan`,
  archetypes:      `${API_BASE_URL}/api/characters/archetypes`,
  telegram:        `${API_BASE_URL}/api/telegram/webhook`,
  aiUsage:         `${API_BASE_URL}/api/ai/usage`,
  aiCohost:        `${API_BASE_URL}/api/ai/cohost`,
  aiGenerateScript:`${API_BASE_URL}/api/ai/generate-script`,
} as const;

/**
 * Adds the active Supabase access token to requests sent through the edge
 * gateway.  The token is deliberately never used as a replacement for the
 * gateway's server credential: the Worker validates it and then injects its
 * own backend-only credential.
 */
export function authenticatedFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  try {
    const raw = localStorage.getItem('auracraft_auth_user');
    const token = raw ? (JSON.parse(raw) as { token?: unknown }).token : null;
    if (typeof token === 'string' && token.length > 0) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  } catch {
    // A malformed/expired local session must not fabricate authorization.
  }
  return fetch(input, { ...init, headers });
}
