import { PROVIDER_PRESETS, TEXT_PROVIDER_PRESETS, PROMPT_TEMPLATES } from './providers.js';
import { getSettings } from './settings.js';
import { t } from '../i18n.js';

// Убирает лишние "/" в конце URL и дописывает версию (например, /v1) и нужный хвост
// (например, /chat/completions или /messages), если их ещё нет
export function normalizeUrl(url, suffix, versionPrefix = '/v1') {
  const clean = url.trim().replace(/\/+$/, '');
  if (!clean) return '';

  if (clean.endsWith(suffix)) {
    return clean;
  }
  if (/\/v\d+[a-z0-9-]*$/i.test(clean)) {
    return `${clean}${suffix}`;
  }
  return `${clean}${versionPrefix}${suffix}`;
}

// Возвращает рабочий URL: официальный при «Напрямую» (или OpenRouter) или введённый при «Прокси» / Custom / Text Completion
export function getActiveUrl(cfg = getSettings()) {
  if (cfg.apiMode === 'text') {
    return cfg.apiUrl || TEXT_PROVIDER_PRESETS[cfg.provider]?.url || '';
  }
  if (cfg.provider === 'openrouter') {
    return PROVIDER_PRESETS.openrouter.url;
  }
  if (cfg.provider === 'custom' || cfg.connectionMode === 'proxy') {
    return cfg.apiUrl;
  }
  return PROVIDER_PRESETS[cfg.provider]?.url || cfg.apiUrl;
}

// Приводит базовый адрес Google/Vertex к виду .../v1beta/models,
// чтобы прокси работали и с голым доменом (https://proxy.example), и с /v1, и с /v1beta/models
function normalizeGoogleModelsUrl(url) {
  const clean = url.trim().replace(/\/+$/, '');
  if (clean.endsWith('/models')) {
    return clean;
  }
  if (clean.endsWith('/v1beta')) {
    return `${clean}/models`;
  }
  const withoutV1 = clean.replace(/\/v1$/, '');
  return `${withoutV1}/v1beta/models`;
}

// Собирает URL для кнопки «Обновить список моделей ↻» (работает и напрямую, и через прокси)
export function buildModelsUrl(cfg = getSettings()) {
  if (cfg.apiMode === 'text') {
    const rawUrl = (cfg.apiUrl || TEXT_PROVIDER_PRESETS[cfg.provider]?.url || '').trim().replace(/\/+$/, '');
    if (!rawUrl) return '';
    const base = rawUrl.replace(/\/completions$/, '');
    return normalizeUrl(base, '/models', '/v1');
  }

  if (cfg.provider === 'openrouter') {
    return PROVIDER_PRESETS.openrouter.modelsUrl;
  }

  if (cfg.provider === 'custom' || cfg.connectionMode === 'proxy') {
    const rawUrl = cfg.apiUrl.trim().replace(/\/+$/, '');
    if (!rawUrl) return '';

    if (cfg.provider === 'google' || cfg.provider === 'vertex') {
      return normalizeGoogleModelsUrl(rawUrl);
    }

    const base = rawUrl.replace(/\/(chat\/completions|messages)$/, '');
    return normalizeUrl(base, '/models', '/v1');
  }

  return PROVIDER_PRESETS[cfg.provider]?.modelsUrl || '';
}

// Собирает URL, заголовки и тело запроса под выбранный режим API и провайдера
export function buildRequest(cleanMessages, cfg = getSettings()) {
  const activeUrl = getActiveUrl(cfg);
  const useStream = Boolean(cfg.stream);

  // Режим Text Completion: склеиваем историю в один текст и шлём на /v1/completions
  if (cfg.apiMode === 'text') {
    const template = PROMPT_TEMPLATES[cfg.promptTemplate] || PROMPT_TEMPLATES.plain;
    const headers = { 'Content-Type': 'application/json' };
    if (cfg.apiKey.trim()) {
      headers['Authorization'] = `Bearer ${cfg.apiKey}`;
    }

    const body = {
      prompt: template.format(cleanMessages),
      stream: useStream,
      max_tokens: 512,
      stop: template.stop
    };
    if (cfg.model.trim()) {
      body.model = cfg.model.trim();
    }

    return {
      url: normalizeUrl(activeUrl, '/completions'),
      headers,
      body,
      extractReply: (data) => data.choices?.[0]?.text,
      extractStreamDelta: (data) => data.choices?.[0]?.text
    };
  }

  if (cfg.provider === 'google' || cfg.provider === 'vertex') {
    const baseUrl = normalizeGoogleModelsUrl(activeUrl);
    const action = useStream ? 'streamGenerateContent?alt=sse&' : 'generateContent?';
    const headers = { 'Content-Type': 'application/json' };
    if (cfg.apiKey.trim()) {
      headers['x-goog-api-key'] = cfg.apiKey.trim();
    }
    return {
      url: `${baseUrl}/${cfg.model}:${action}key=${cfg.apiKey}`,
      headers,
      body: {
        contents: cleanMessages.map((msg) => ({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: msg.text }]
        }))
      },
      extractReply: (data) => data.candidates?.[0]?.content?.parts?.[0]?.text,
      extractStreamDelta: (data) => data.candidates?.[0]?.content?.parts?.[0]?.text
    };
  }

  if (cfg.provider === 'anthropic') {
    return {
      url: normalizeUrl(activeUrl, '/messages'),
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': cfg.apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: {
        model: cfg.model,
        max_tokens: 4096,
        stream: useStream,
        messages: cleanMessages.map((msg) => ({ role: msg.role, content: msg.text }))
      },
      extractReply: (data) => data.content?.[0]?.text,
      extractStreamDelta: (data) => (data.type === 'content_block_delta' ? data.delta?.text : '')
    };
  }

  // OpenRouter, OpenAI, DeepSeek и Custom работают по единому формату OpenAI
  const headers = { 'Content-Type': 'application/json' };
  if (cfg.apiKey.trim()) {
    headers['Authorization'] = `Bearer ${cfg.apiKey}`;
  }

  return {
    url: normalizeUrl(activeUrl, '/chat/completions'),
    headers,
    body: {
      model: cfg.model,
      stream: useStream,
      messages: cleanMessages.map((msg) => ({ role: msg.role, content: msg.text }))
    },
    extractReply: (data) => data.choices?.[0]?.message?.content,
    extractStreamDelta: (data) => data.choices?.[0]?.delta?.content
  };
}

// Разбирает одну строку формата SSE (data: {...}) и дописывает кусочек текста в сообщение
function processSseLine(line, extractDelta, pendingMsg, state) {
  const trimmed = line.trim();
  if (!trimmed.startsWith('data:')) return;

  const payload = trimmed.slice(5).trim();
  if (!payload || payload === '[DONE]') return;

  let parsed;
  try {
    parsed = JSON.parse(payload);
  } catch {
    return;
  }

  if (parsed.error?.message) {
    throw new Error(parsed.error.message);
  }

  const delta = extractDelta(parsed);
  if (!delta) return;

  if (!state.started) {
    pendingMsg.text = '';
    state.started = true;
  }
  pendingMsg.text += delta;
}

// Читает потоковый ответ (SSE) по мере прихода кусочков с сервера
async function readSseStream(response, extractDelta, pendingMsg, onUpdate = null) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const state = { started: false };
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      processSseLine(line, extractDelta, pendingMsg, state);
    }
    if (state.started && onUpdate) {
      onUpdate();
    }
  }

  if (buffer.trim()) {
    processSseLine(buffer, extractDelta, pendingMsg, state);
  }

  if (!state.started || !pendingMsg.text) {
    throw new Error(t('apiClient.emptyResponse'));
  }
}

// Универсальное чтение ответа API (поддерживает и SSE-стрим, и обычный JSON)
export async function readApiResponse(response, req, targetMsg, onUpdate = null) {
  if (!response.ok) {
    const errorText = await response.text();
    let errorMessage = '';
    try {
      errorMessage = JSON.parse(errorText)?.error?.message || '';
    } catch {
      // Если сервер прислал ошибку не в JSON — покажем её сырым текстом ниже
    }
    throw new Error(errorMessage || errorText || t('apiClient.serverError', { status: response.status }));
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('text/event-stream') && response.body) {
    await readSseStream(response, req.extractStreamDelta, targetMsg, onUpdate);
    return targetMsg.text;
  }

  const rawText = await response.text();

  // Запасной вариант: если прокси прислал SSE-текст (data: ...), но без заголовка text/event-stream
  if (rawText.trimStart().startsWith('data:')) {
    const state = { started: false };
    for (const line of rawText.split('\n')) {
      processSseLine(line, req.extractStreamDelta, targetMsg, state);
    }
    if (!state.started || !targetMsg.text) {
      throw new Error(t('apiClient.emptyResponse'));
    }
    return targetMsg.text;
  }

  const data = JSON.parse(rawText);
  const reply = req.extractReply(data);
  if (!reply) {
    throw new Error(t('apiClient.emptyResponse'));
  }
  targetMsg.text = reply;
  return reply;
}

// Отправляет запрос на API через наш локальный сервер (/api/proxy), если сайт открыт по http(s),
// либо напрямую из браузера, если файл открыт с диска (file://)
export function apiFetch(url, { method = 'GET', headers = {}, body, signal } = {}) {
  const isLocalServer = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  if (!isLocalServer) {
    const directOptions = { method, headers, signal };
    if (body !== undefined && method !== 'GET' && method !== 'HEAD') {
      directOptions.body = typeof body === 'string' ? body : JSON.stringify(body);
    }
    return fetch(url, directOptions);
  }

  return fetch('/api/proxy', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, method, headers, body }),
    signal
  });
}
