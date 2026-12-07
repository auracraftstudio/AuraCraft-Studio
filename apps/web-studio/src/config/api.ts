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
