const messagesList = document.getElementById('messages'); // document: вся текущая 
// веб страница глазами JS; getElementById - встроенный в браузер метод поиска. 
// Ты передаёшь ему в скобках id (уникальное имя блока из HTML),
// а он находит этот блок на странице и 
// возвращает его в JavaScript, чтобы им можно было управлять из кода.

// Обе этих переменных работают также, как и переменная выше: 
// находят куски экрана, чтобы код мог с ними работать: 
// chatForm - это **весь нижний блок отправки**, userInput - 
// **само текстовое поле**. 
const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');

const homeView = document.getElementById('home-view');
const chatView = document.getElementById('chat-view');
const homeChatsBtn = document.getElementById('home-chats-btn');
const homeWorkspaceBtn = document.getElementById('home-workspace-btn');
const workspaceModal = document.getElementById('workspace-modal');
const closeWorkspaceBtn = document.getElementById('close-workspace-btn');
const workspaceApiBtn = document.getElementById('workspace-api-btn');
const workspacePresetsBtn = document.getElementById('workspace-presets-btn');
const workspacePresetsPanel = document.getElementById('workspace-presets-panel');
const backHomeBtn = document.getElementById('back-home-btn');

const settingsBtn = document.getElementById('settings-btn');
const settingsModal = document.getElementById('settings-modal');
const settingsForm = document.getElementById('settings-form');
const closeSettingsBtn = document.getElementById('close-settings');
const apiModeChatBtn = document.getElementById('api-mode-chat');
const apiModeTextBtn = document.getElementById('api-mode-text');
const apiProviderSelect = document.getElementById('api-provider');
const connectionModeField = document.getElementById('connection-mode-field');
const modeDirectBtn = document.getElementById('mode-direct');
const modeProxyBtn = document.getElementById('mode-proxy');
const apiUrlField = document.getElementById('api-url-field');
const apiUrlLabel = document.getElementById('api-url-label');
const apiUrlInput = document.getElementById('api-url');
const apiKeyInput = document.getElementById('api-key');
const modelSelectRow = document.getElementById('model-select-row');
const apiModelSelect = document.getElementById('api-model-select');
const refreshModelsBtn = document.getElementById('refresh-models');
const apiModelInput = document.getElementById('api-model');
const modelsStatus = document.getElementById('models-status');
const promptTemplateField = document.getElementById('prompt-template-field');
const promptTemplateSelect = document.getElementById('prompt-template');
const apiStreamCheckbox = document.getElementById('api-stream');
const testConnectionBtn = document.getElementById('test-connection');
const testStatus = document.getElementById('test-status');

// Готовые адреса и актуальные списки моделей для провайдеров
// Всё, что ты добавишь сюда, автоматически появится в выпадающем списке в интерфейсе
const PROVIDER_PRESETS = {
  anthropic: {
    label: 'Anthropic Claude',
    url: 'https://api.anthropic.com/v1/messages',
    modelsUrl: 'https://api.anthropic.com/v1/models',
    models: ['claude-sonnet-5.5', 'claude-sonnet-5', 'claude-sonnet-4.6', 'claude-opus-5', 'claude-opus-5.5', 'claude-opus-4.7', 'claude-fable-5.1', 'claude-fable-5.2'],
    placeholder: 'claude-sonnet-5.5'
  },
  openrouter: {
    label: 'OpenRouter',
    url: 'https://openrouter.ai/api/v1/chat/completions',
    modelsUrl: 'https://openrouter.ai/api/v1/models',
    models: ['deepseek/deepseek-v4-pro', 'openai/gpt-6-luna', 'anthropic/claude-sonnet-5.5', 'google/gemini-4-argon'],
    placeholder: 'deepseek/deepseek-v4-pro'
  },
  openai: {
    label: 'OpenAI',
    url: 'https://api.openai.com/v1/chat/completions',
    modelsUrl: 'https://api.openai.com/v1/models',
    models: ['gpt-6-luna', 'gpt-6.2-sol', 'gpt-6.2-astra'],
    placeholder: 'gpt-6-luna'
  },
  deepseek: {
    label: 'DeepSeek',
    url: 'https://api.deepseek.com/chat/completions',
    modelsUrl: 'https://api.deepseek.com/models',
    models: ['deepseek-v4-pro', 'deepseek-v4-flash', 'deepseek-v4.1-flash', 'deepseek-v3.2', 'deepseek-chat', 'deepseek-reasoner'],
    placeholder: 'deepseek-v4-pro'
  },
  google: {
    label: 'Google Gemini',
    url: 'https://generativelanguage.googleapis.com/v1beta/models',
    modelsUrl: 'https://generativelanguage.googleapis.com/v1beta/models',
    models: ['gemini-4-argon', 'gemini-4-neon', 'gemini-4-carbon', 'gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.1-pro'],
    placeholder: 'gemini-4-argon'
  },
  moonshot: {
    label: 'Moonshot (Kimi)',
    url: 'https://api.moonshot.ai/v1/chat/completions',
    modelsUrl: 'https://api.moonshot.ai/v1/models',
    models: ['kimi-k3.1-pro', 'kimi-k3', 'kimi-k2.3'],
    placeholder: 'kimi-k3'
  },
  glm: {
    label: 'Z.ai (GLM)',
    url: 'https://api.z.ai/api/paas/v4/chat/completions',
    modelsUrl: 'https://api.z.ai/api/paas/v4/models',
    models: ['glm-5.3-flash', 'glm-5.3', 'glm-5.2'],
    placeholder: 'glm-5.3'
  },
  grok: {
    label: 'xAI (Grok)',
    url: 'https://api.x.ai/v1/chat/completions',
    modelsUrl: 'https://api.x.ai/v1/models',
    models: ['grok-4.7', 'grok-4.6', 'grok-4.5'],
    placeholder: 'grok-4.7'
  },
  mistral: {
    label: 'Mistral AI',
    url: 'https://api.mistral.ai/v1/chat/completions',
    modelsUrl: 'https://api.mistral.ai/v1/models',
    models: ['mistral-large-latest', 'mistral-small-latest'],
    placeholder: 'mistral-large-latest'
  },
  vertex: {
    label: 'Google Vertex AI',
    url: 'https://aiplatform.googleapis.com/v1/publishers/google/models',
    modelsUrl: '',
    models: ['gemini-4-argon', 'gemini-4-neon', 'gemini-4-carbon', 'gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.1-pro'],
    placeholder: 'gemini-4-argon'
  },
  custom: {
    label: 'Custom (OpenAI-совместимый)',
    url: '',
    modelsUrl: '',
    models: [],
    placeholder: 'id модели'
  }
};

// Готовые адреса локальных серверов для режима Text Completion (/v1/completions)
const TEXT_PROVIDER_PRESETS = {
  koboldcpp: {
    label: 'KoboldCpp',
    url: 'http://127.0.0.1:5001/v1/completions',
    modelsUrl: 'http://127.0.0.1:5001/v1/models',
    models: [],
    placeholder: 'необязательно (текущая модель)'
  },
  llamacpp: {
    label: 'llama.cpp (llama-server)',
    url: 'http://127.0.0.1:8080/v1/completions',
    modelsUrl: 'http://127.0.0.1:8080/v1/models',
    models: [],
    placeholder: 'необязательно (текущая модель)'
  },
  lmstudio: {
    label: 'LM Studio',
    url: 'http://127.0.0.1:1234/v1/completions',
    modelsUrl: 'http://127.0.0.1:1234/v1/models',
    models: [],
    placeholder: 'id загруженной модели'
  },
  ollama: {
    label: 'Ollama',
    url: 'http://127.0.0.1:11434/v1/completions',
    modelsUrl: 'http://127.0.0.1:11434/v1/models',
    models: [],
    placeholder: 'llama3.2:latest'
  },
  oobabooga: {
    label: 'Oobabooga / TabbyAPI',
    url: 'http://127.0.0.1:5000/v1/completions',
    modelsUrl: 'http://127.0.0.1:5000/v1/models',
    models: [],
    placeholder: 'необязательно'
  },
  custom: {
    label: 'Custom (/v1/completions)',
    url: '',
    modelsUrl: '',
    models: [],
    placeholder: 'id модели (необязательно)'
  }
};

// Шаблоны склейки переписки в одну строку для Text Completion
const PROMPT_TEMPLATES = {
  plain: {
    stop: ['\nUser:', '\nAssistant:'],
    format: (msgs) => {
      const lines = msgs.map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`);
      return `${lines.join('\n')}\nAssistant:`;
    }
  },
  chatml: {
    stop: ['<|im_end|>', '<|im_start|>'],
    format: (msgs) => {
      const blocks = msgs.map((m) => `<|im_start|>${m.role}\n${m.text}<|im_end|>`);
      return `${blocks.join('\n')}\n<|im_start|>assistant\n`;
    }
  },
  llama3: {
    stop: ['<|eot_id|>', '<|start_header_id|>'],
    format: (msgs) => {
      const blocks = msgs.map((m) => `<|start_header_id|>${m.role}<|end_header_id|>\n\n${m.text}<|eot_id|>`);
      return `${blocks.join('')}<|start_header_id|>assistant<|end_header_id|>\n\n`;
    }
  },
  mistral: {
    stop: ['</s>', '[INST]'],
    format: (msgs) => msgs.map((m) => (
      m.role === 'user' ? `[INST] ${m.text} [/INST]` : `${m.text}</s>`
    )).join('')
  }
};

// Настройки API по умолчанию (OpenRouter работает прямо из браузера)
const DEFAULT_SETTINGS = {
  apiMode: 'chat',
  provider: 'openrouter',
  connectionMode: 'direct',
  apiUrl: '',
  apiKey: '',
  model: PROVIDER_PRESETS.openrouter.models[0],
  promptTemplate: 'plain',
  stream: true
};

let currentApiMode = 'chat';
let currentMode = 'direct';

function loadSettings() {
  const saved = localStorage.getItem('mt_settings');
  return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
}

let settings = loadSettings();

// Здесь хранится вся история текущего чата
const messages = [];


// Эта функция рисует на экране всю переписку из памяти 
// (из массива const messages = []).

// Каждый раз, когда появляется новое сообщение, она: 
// 1. Стирает всё, что сейчас показано в ленте на экране
// Берёт все сообщения из списка messages и заново выкладывает их в ленту по одному
// Прокручивает экран в самый низ к последнему сообщению
function renderMessages() {
  messagesList.innerHTML = '';

  for (const msg of messages) {
    const div = document.createElement('div');
    div.className = `message ${msg.role}`;
    div.textContent = msg.text;
    messagesList.appendChild(div);
  }

  // Прокручиваем ленту вниз к новому сообщению
  messagesList.scrollTop = messagesList.scrollHeight;
}

// Возвращает рабочий URL: официальный при «Напрямую» (или OpenRouter) или введённый при «Прокси» / Custom / Text Completion
function getActiveUrl(cfg = settings) {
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

// Собирает URL, заголовки и тело запроса под выбранный режим API и провайдера
function buildRequest(cleanMessages, cfg = settings) {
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
    const baseUrl = activeUrl.replace(/\/+$/, '');
    const action = useStream ? 'streamGenerateContent?alt=sse&' : 'generateContent?';
    return {
      url: `${baseUrl}/${cfg.model}:${action}key=${cfg.apiKey}`,
      headers: { 'Content-Type': 'application/json' },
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
    throw new Error('Модель вернула пустой ответ.');
  }
}

// Универсальное чтение ответа API (поддерживает и SSE-стрим, и обычный JSON)
async function readApiResponse(response, req, targetMsg, onUpdate = null) {
  if (!response.ok) {
    const errorText = await response.text();
    let errorMessage = '';
    try {
      errorMessage = JSON.parse(errorText)?.error?.message || '';
    } catch {
      // Если сервер прислал ошибку не в JSON — покажем её сырым текстом ниже
    }
    throw new Error(errorMessage || errorText || `Ошибка сервера: ${response.status}`);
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
      throw new Error('Модель вернула пустой ответ.');
    }
    return targetMsg.text;
  }

  const data = JSON.parse(rawText);
  const reply = req.extractReply(data);
  if (!reply) {
    throw new Error('Модель вернула пустой ответ.');
  }
  targetMsg.text = reply;
  return reply;
}

// Отправляет запрос на API через наш локальный сервер (/api/proxy), если сайт открыт по http(s),
// либо напрямую из браузера, если файл открыт с диска (file://)
function apiFetch(url, { method = 'GET', headers = {}, body } = {}) {
  const isLocalServer = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  if (!isLocalServer) {
    const directOptions = { method, headers };
    if (body !== undefined && method !== 'GET' && method !== 'HEAD') {
      directOptions.body = typeof body === 'string' ? body : JSON.stringify(body);
    }
    return fetch(url, directOptions);
  }

  return fetch('/api/proxy', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, method, headers, body })
  });
}

async function askAI() {
  if (settings.apiMode !== 'text' && settings.provider !== 'custom' && !settings.apiKey.trim()) {
    messages.push({ role: 'error', text: 'Сначала впиши API Key в настройках («⚙ Настройки» в правом верхнем углу).' });
    renderMessages();
    return;
  }

  // Убираем сообщения с ошибками из истории перед отправкой
  const cleanMessages = messages.filter((msg) => msg.role === 'user' || msg.role === 'assistant');

  // Добавляем временную заглушку «...», пока ждём ответ
  const pendingMsg = { role: 'assistant', text: '...' };
  messages.push(pendingMsg);
  renderMessages();

  try {
    const req = buildRequest(cleanMessages);
    const response = await apiFetch(req.url, {
      method: 'POST',
      headers: req.headers,
      body: req.body
    });

    await readApiResponse(response, req, pendingMsg, renderMessages);
  } catch (err) {
    pendingMsg.role = 'error';
    pendingMsg.text = `Не удалось получить ответ: ${err.message}`;
  }

  renderMessages();
}

function sendMessage() {
  const text = userInput.value.trim();
  if (!text) return;

  messages.push({ role: 'user', text });
  userInput.value = '';
  userInput.style.height = 'auto';

  renderMessages();
  askAI();
}

// Этот кусок кода отвечает за нажатие на кнопку отправки (стрелочку →)
chatForm.addEventListener('submit', (event) => {
  event.preventDefault();
  sendMessage();
});

// Enter отправляет, Shift + Enter переносит строку
userInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});

// Поле ввода плавно растёт по высоте, если текста много
userInput.addEventListener('input', () => {
  userInput.style.height = 'auto';
  userInput.style.height = userInput.scrollHeight + 'px';
});

// Возвращает набор пресетов под выбранный режим API
function getPresetsForMode(apiMode = currentApiMode) {
  return apiMode === 'text' ? TEXT_PROVIDER_PRESETS : PROVIDER_PRESETS;
}

// Заполняет выпадающий список моделей под выбранного провайдера
function populateModels(provider, selectedModel, customList = null, apiMode = currentApiMode) {
  const presets = getPresetsForMode(apiMode);
  const preset = presets[provider] || presets.custom;
  apiModelInput.placeholder = preset.placeholder;
  modelsStatus.textContent = '';

  // В режиме Text Completion или для Custom при отсутствии загруженного списка — ручной ввод
  // (но если это локалка с кнопкой ↻, оставляем её доступной через select)
  if (apiMode === 'text') {
    const list = customList || [];
    if (list.length === 0) {
      modelSelectRow.classList.remove('hidden');
      apiModelSelect.innerHTML = '';
      const manualOption = document.createElement('option');
      manualOption.value = '__manual__';
      manualOption.textContent = 'Ввести вручную (или нажмите ↻)...';
      apiModelSelect.appendChild(manualOption);
      apiModelSelect.value = '__manual__';
      apiModelInput.classList.remove('hidden');
      apiModelInput.required = false;
      apiModelInput.value = selectedModel || '';
      return;
    }
  } else if (provider === 'custom') {
    modelSelectRow.classList.add('hidden');
    apiModelInput.classList.remove('hidden');
    apiModelInput.required = true;
    apiModelInput.value = selectedModel || '';
    return;
  }

  modelSelectRow.classList.remove('hidden');
  const list = customList || preset.models;

  apiModelSelect.innerHTML = '';
  for (const modelId of list) {
    const option = document.createElement('option');
    option.value = modelId;
    option.textContent = modelId;
    apiModelSelect.appendChild(option);
  }

  const manualOption = document.createElement('option');
  manualOption.value = '__manual__';
  manualOption.textContent = 'Ввести вручную...';
  apiModelSelect.appendChild(manualOption);

  if (selectedModel && list.includes(selectedModel)) {
    apiModelSelect.value = selectedModel;
    apiModelInput.classList.add('hidden');
    apiModelInput.required = false;
    apiModelInput.value = selectedModel;
  } else if (selectedModel || apiMode === 'text') {
    apiModelSelect.value = '__manual__';
    apiModelInput.classList.remove('hidden');
    apiModelInput.required = apiMode !== 'text';
    apiModelInput.value = selectedModel || '';
  } else {
    apiModelSelect.value = list[0];
    apiModelInput.classList.add('hidden');
    apiModelInput.required = false;
    apiModelInput.value = list[0];
  }
}

// Загружает актуальный список моделей с сервера провайдера
async function fetchModels() {
  const provider = apiProviderSelect.value;
  const preset = getPresetsForMode(currentApiMode)[provider];
  const apiKey = apiKeyInput.value.trim();

  let url = preset?.modelsUrl || '';
  if (currentApiMode === 'text') {
    const rawUrl = apiUrlInput.value.trim().replace(/\/+$/, '');
    if (rawUrl.endsWith('/completions')) {
      url = rawUrl.replace(/\/completions$/, '/models');
    } else if (rawUrl.endsWith('/v1')) {
      url = `${rawUrl}/models`;
    } else if (rawUrl) {
      url = `${rawUrl}/v1/models`;
    }
  }

  if (!url) {
    modelsStatus.textContent = 'Сначала впиши API URL.';
    return;
  }
  if (currentApiMode !== 'text' && provider !== 'openrouter' && !apiKey) {
    modelsStatus.textContent = 'Сначала впиши API Key, чтобы загрузить список моделей.';
    return;
  }

  modelsStatus.textContent = 'Загружаю список моделей...';

  try {
    const headers = {};

    if (currentApiMode !== 'text' && provider === 'google') {
      url = `${url}?key=${apiKey}`;
    } else if (currentApiMode !== 'text' && provider === 'anthropic') {
      headers['x-api-key'] = apiKey;
      headers['anthropic-version'] = '2023-06-01';
      headers['anthropic-dangerous-direct-browser-access'] = 'true';
    } else if (apiKey) {
      headers['Authorization'] = `Bearer ${apiKey}`;
    }

    const response = await apiFetch(url, { method: 'GET', headers });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || `Ошибка ${response.status}`);
    }

    let modelIds = [];
    if (currentApiMode !== 'text' && provider === 'google') {
      modelIds = (data.models || []).map((m) => m.name.replace(/^models\//, ''));
    } else {
      modelIds = (data.data || []).map((m) => m.id);
    }

    if (modelIds.length === 0) {
      throw new Error('Сервер вернул пустой список.');
    }

    modelIds.sort();
    populateModels(provider, apiModelInput.value.trim(), modelIds, currentApiMode);
    modelsStatus.textContent = `Загружено моделей: ${modelIds.length}`;
  } catch (err) {
    modelsStatus.textContent = `Не удалось загрузить: ${err.message}`;
  }
}

// Переключает отображение режимов «Напрямую» / «Через прокси», поля URL и шаблона промпта
function updateConnectionUI(provider, mode, apiMode = currentApiMode) {
  currentApiMode = apiMode;
  currentMode = mode;

  apiModeChatBtn.classList.toggle('active', apiMode === 'chat');
  apiModeTextBtn.classList.toggle('active', apiMode === 'text');
  modeDirectBtn.classList.toggle('active', mode === 'direct');
  modeProxyBtn.classList.toggle('active', mode === 'proxy');

  if (apiMode === 'text') {
    connectionModeField.classList.add('hidden');
    apiUrlField.classList.remove('hidden');
    apiUrlLabel.textContent = 'API URL';
    apiUrlInput.placeholder = 'http://127.0.0.1:5001/v1/completions';
    apiUrlInput.required = true;
    apiKeyInput.placeholder = 'необязательно для локалок';
    promptTemplateField.classList.remove('hidden');
    return;
  }

  apiKeyInput.placeholder = 'sk-...';
  promptTemplateField.classList.add('hidden');

  if (provider === 'custom') {
    connectionModeField.classList.add('hidden');
    apiUrlField.classList.remove('hidden');
    apiUrlLabel.textContent = 'API URL';
    apiUrlInput.placeholder = 'https://your-server.example/v1/chat/completions';
    apiUrlInput.required = true;
    return;
  }

  if (provider === 'openrouter') {
    connectionModeField.classList.add('hidden');
    apiUrlField.classList.add('hidden');
    apiUrlInput.required = false;
    return;
  }

  connectionModeField.classList.remove('hidden');

  if (mode === 'proxy') {
    apiUrlField.classList.remove('hidden');
    apiUrlLabel.textContent = 'Proxy URL';
    apiUrlInput.placeholder = PROVIDER_PRESETS[provider]?.url || 'https://your-proxy.example/...';
    apiUrlInput.required = true;
  } else {
    apiUrlField.classList.add('hidden');
    apiUrlInput.required = false;
  }
}

// Собирает текущие значения из формы настроек (ещё до нажатия «Сохранить»)
function getFormSettings() {
  const apiMode = currentApiMode;
  const provider = apiProviderSelect.value;
  const model = (provider === 'custom' || apiModelSelect.value === '__manual__')
    ? apiModelInput.value.trim()
    : apiModelSelect.value;

  const connectionMode = (apiMode === 'text' || provider === 'custom')
    ? 'proxy'
    : (provider === 'openrouter' ? 'direct' : currentMode);

  return {
    apiMode,
    provider,
    connectionMode,
    apiUrl: apiUrlInput.value.trim(),
    apiKey: apiKeyInput.value.trim(),
    model,
    promptTemplate: promptTemplateSelect.value || 'plain',
    stream: apiStreamCheckbox.checked
  };
}

// Быстрый тест соединения прямо из окна настроек без отправки в чат
async function testConnection() {
  const cfg = getFormSettings();

  if (cfg.apiMode !== 'text' && cfg.provider !== 'custom' && !cfg.apiKey) {
    testStatus.className = 'field-hint error';
    testStatus.textContent = 'Сначала впиши API Key.';
    return;
  }
  if ((cfg.apiMode === 'text' || cfg.provider === 'custom' || cfg.connectionMode === 'proxy') && !cfg.apiUrl) {
    testStatus.className = 'field-hint error';
    testStatus.textContent = 'Сначала впиши URL.';
    return;
  }
  if (cfg.apiMode !== 'text' && !cfg.model) {
    testStatus.className = 'field-hint error';
    testStatus.textContent = 'Сначала выбери или впиши модель.';
    return;
  }

  testConnectionBtn.disabled = true;
  testStatus.className = 'field-hint';
  testStatus.textContent = 'Проверяю соединение...';

  const startedAt = performance.now();
  try {
    const req = buildRequest([{ role: 'user', text: 'Ответь одним словом: ОК' }], cfg);
    const response = await apiFetch(req.url, {
      method: 'POST',
      headers: req.headers,
      body: req.body
    });

    const tempMsg = { text: '' };
    const reply = await readApiResponse(response, req, tempMsg);
    const sec = ((performance.now() - startedAt) / 1000).toFixed(1);

    testStatus.className = 'field-hint ok';
    testStatus.textContent = `Работает (${sec}с): ${reply.trim().slice(0, 50)}`;
  } catch (err) {
    const msg = err.message === 'Failed to fetch'
      ? 'Failed to fetch (возможен CORS или неверный URL)'
      : err.message;
    testStatus.className = 'field-hint error';
    testStatus.textContent = `Ошибка: ${msg}`;
  } finally {
    testConnectionBtn.disabled = false;
  }
}

// Переключает режим API (Chat / Text Completion) в окне настроек
function switchApiMode(apiMode) {
  if (currentApiMode === apiMode) return;
  currentApiMode = apiMode;
  populateProviders(apiMode);

  const defaultProvider = apiMode === 'text' ? 'koboldcpp' : 'openrouter';
  const preset = getPresetsForMode(apiMode)[defaultProvider];
  apiProviderSelect.value = defaultProvider;
  apiUrlInput.value = apiMode === 'text' ? (preset?.url || '') : '';

  updateConnectionUI(defaultProvider, currentMode, apiMode);
  populateModels(defaultProvider, apiMode === 'text' ? '' : preset?.models[0], null, apiMode);
}

// Переключение между гостевой страницей и экраном чата
function showHome() {
  chatView.classList.add('hidden');
  homeView.classList.remove('hidden');
}

function showChat() {
  homeView.classList.add('hidden');
  chatView.classList.remove('hidden');
  userInput.focus();
}

// Открытие окна настроек API (работает и с Home, и из Chats)
function openSettingsModal() {
  const apiMode = settings.apiMode || 'chat';
  const provider = settings.provider || (apiMode === 'text' ? 'koboldcpp' : 'openrouter');
  const mode = settings.connectionMode || 'direct';

  currentApiMode = apiMode;
  populateProviders(apiMode);
  apiProviderSelect.value = getPresetsForMode(apiMode)[provider] ? provider : 'custom';
  apiUrlInput.value = settings.apiUrl || (apiMode === 'text' ? (TEXT_PROVIDER_PRESETS[provider]?.url || '') : '');
  apiKeyInput.value = settings.apiKey;
  promptTemplateSelect.value = settings.promptTemplate || 'plain';
  testStatus.textContent = '';
  testStatus.className = 'field-hint';
  updateConnectionUI(apiProviderSelect.value, mode, apiMode);
  populateModels(apiProviderSelect.value, settings.model, null, apiMode);
  settingsModal.classList.remove('hidden');
}

// Открытие и закрытие Workspace поверх Home
function openWorkspace() {
  workspaceModal.classList.remove('hidden');
}

function closeWorkspace() {
  workspaceModal.classList.add('hidden');
}

homeChatsBtn.addEventListener('click', showChat);
homeWorkspaceBtn.addEventListener('click', openWorkspace);
closeWorkspaceBtn.addEventListener('click', closeWorkspace);
workspaceModal.addEventListener('click', (event) => {
  if (event.target === workspaceModal) {
    closeWorkspace();
  }
});
workspaceApiBtn.addEventListener('click', openSettingsModal);
workspacePresetsBtn.addEventListener('click', () => {
  const isHidden = workspacePresetsPanel.classList.toggle('hidden');
  workspacePresetsBtn.classList.toggle('active', !isHidden);
});
backHomeBtn.addEventListener('click', showHome);
settingsBtn.addEventListener('click', openSettingsModal);

apiModeChatBtn.addEventListener('click', () => switchApiMode('chat'));
apiModeTextBtn.addEventListener('click', () => switchApiMode('text'));

modeDirectBtn.addEventListener('click', () => {
  updateConnectionUI(apiProviderSelect.value, 'direct', currentApiMode);
});

modeProxyBtn.addEventListener('click', () => {
  updateConnectionUI(apiProviderSelect.value, 'proxy', currentApiMode);
  apiUrlInput.focus();
});

// При смене провайдера обновляем режим подключения, URL (для Text Completion) и список моделей
apiProviderSelect.addEventListener('change', () => {
  const provider = apiProviderSelect.value;
  const preset = getPresetsForMode(currentApiMode)[provider];

  if (currentApiMode === 'text') {
    apiUrlInput.value = preset?.url || '';
  }

  updateConnectionUI(provider, currentMode, currentApiMode);
  if (currentApiMode === 'text') {
    populateModels(provider, '', null, 'text');
  } else if (preset && provider !== 'custom') {
    populateModels(provider, preset.models[0], null, 'chat');
  } else {
    populateModels('custom', '', null, 'chat');
  }
});

// Если выбрали «Ввести вручную...» — показываем текстовое поле
apiModelSelect.addEventListener('change', () => {
  if (apiModelSelect.value === '__manual__') {
    apiModelInput.classList.remove('hidden');
    apiModelInput.required = currentApiMode !== 'text';
    apiModelInput.value = '';
    apiModelInput.focus();
  } else {
    apiModelInput.classList.add('hidden');
    apiModelInput.required = false;
    apiModelInput.value = apiModelSelect.value;
  }
});

refreshModelsBtn.addEventListener('click', fetchModels);
testConnectionBtn.addEventListener('click', testConnection);

closeSettingsBtn.addEventListener('click', () => {
  settingsModal.classList.add('hidden');
});

settingsModal.addEventListener('click', (event) => {
  if (event.target === settingsModal) {
    settingsModal.classList.add('hidden');
  }
});

settingsForm.addEventListener('submit', (event) => {
  event.preventDefault();
  settings = getFormSettings();
  localStorage.setItem('mt_settings', JSON.stringify(settings));
  settingsModal.classList.add('hidden');
});

// Заполняет список провайдеров в интерфейсе автоматически из выбранного набора пресетов
function populateProviders(apiMode = currentApiMode) {
  const presets = getPresetsForMode(apiMode);
  apiProviderSelect.innerHTML = '';
  for (const [key, preset] of Object.entries(presets)) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = preset.label || key;
    apiProviderSelect.appendChild(option);
  }
}

// Убирает лишние "/" в конце URL и дописывает нужный хвост 
// (например, /chat/completions), если его ещё нет
function normalizeUrl(url, suffix) {
  const clean = url.trim().replace(/\/+$/, '');

  if (clean.endsWith(suffix)) {
    return clean;
  } else {
    return `${clean}${suffix}`;
  }
}

// Переключение стриминга прямо из главного экрана сохраняется мгновенно
apiStreamCheckbox.checked = settings.stream !== false;
apiStreamCheckbox.addEventListener('change', () => {
  settings.stream = apiStreamCheckbox.checked;
  localStorage.setItem('mt_settings', JSON.stringify(settings));
});

// Рисуем список провайдеров и стартовое приветствие при открытии страницы
populateProviders();
renderMessages();
