import { PROVIDER_PRESETS } from './providers.js';

const STORAGE_KEY = 'mt_settings';

// Настройки API по умолчанию (OpenRouter работает прямо из браузера)
export const DEFAULT_SETTINGS = {
  apiMode: 'chat',
  provider: 'openrouter',
  connectionMode: 'direct',
  apiUrl: '',
  apiKey: '',
  model: PROVIDER_PRESETS.openrouter.models[0],
  promptTemplate: 'plain',
  stream: true
};

function loadSettings() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : { ...DEFAULT_SETTINGS };
}

let settings = loadSettings();

export function getSettings() {
  return settings;
}

export function saveSettings(nextSettings) {
  settings = { ...DEFAULT_SETTINGS, ...nextSettings };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  return settings;
}

export function updateSetting(key, value) {
  settings[key] = value;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  return settings;
}
