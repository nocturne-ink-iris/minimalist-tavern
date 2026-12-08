import { PROVIDER_PRESETS, TEXT_PROVIDER_PRESETS, getPresetsForMode } from '../api/providers.js';
import { getSettings, saveSettings, updateSetting } from '../api/settings.js';
import { buildRequest, buildModelsUrl, apiFetch, readApiResponse } from '../api/client.js';
import { t } from '../i18n.js';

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

let currentApiMode = 'chat';
let currentMode = 'direct';

// Заполняет список провайдеров в интерфейсе автоматически из выбранного набора пресетов
function populateProviders(apiMode = currentApiMode) {
  const presets = getPresetsForMode(apiMode);
  apiProviderSelect.innerHTML = '';
  for (const [key, preset] of Object.entries(presets)) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = preset.labelKey ? t(preset.labelKey) : (preset.label || key);
    apiProviderSelect.appendChild(option);
  }
}

// Заполняет выпадающий список моделей под выбранного провайдера
function populateModels(provider, selectedModel, customList = null, apiMode = currentApiMode) {
  const presets = getPresetsForMode(apiMode);
  const preset = presets[provider] || presets.custom;
  apiModelInput.placeholder = preset.placeholderKey ? t(preset.placeholderKey) : preset.placeholder;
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
      manualOption.textContent = t('apiSettings.manualPromptText');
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
  manualOption.textContent = t('apiSettings.manualPromptChat');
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

// Загружает актуальный список моделей с сервера провайдера (или прокси)
async function fetchModels() {
  const cfg = getFormSettings();
  const { provider, apiKey } = cfg;

  let url = buildModelsUrl(cfg);

  if (!url) {
    modelsStatus.textContent = t('apiSettings.modelsStatus.needUrl');
    return;
  }
  if (currentApiMode !== 'text' && provider !== 'openrouter' && !apiKey) {
    modelsStatus.textContent = t('apiSettings.modelsStatus.needKey');
    return;
  }

  modelsStatus.textContent = t('apiSettings.modelsStatus.loading');

  try {
    const headers = {};

    if (currentApiMode !== 'text' && (provider === 'google' || provider === 'vertex')) {
      url = `${url}?key=${apiKey}`;
      if (apiKey) {
        headers['x-goog-api-key'] = apiKey;
      }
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
      throw new Error(data.error?.message || t('apiSettings.modelsStatus.httpError', { status: response.status }));
    }

    let modelIds = [];
    if (currentApiMode !== 'text' && (provider === 'google' || provider === 'vertex')) {
      modelIds = (data.models || []).map((m) => m.name.replace(/^models\//, ''));
      if (modelIds.length === 0 && Array.isArray(data.data)) {
        modelIds = data.data.map((m) => m.id);
      }
    } else {
      modelIds = (data.data || []).map((m) => m.id);
    }

    if (modelIds.length === 0) {
      throw new Error(t('apiSettings.modelsStatus.emptyList'));
    }

    modelIds.sort();
    populateModels(provider, apiModelInput.value.trim(), modelIds, currentApiMode);
    modelsStatus.textContent = t('apiSettings.modelsStatus.loaded', { count: modelIds.length });
  } catch (err) {
    modelsStatus.textContent = t('apiSettings.modelsStatus.loadFailed', { message: err.message });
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
    apiKeyInput.placeholder = t('apiSettings.placeholders.optionalLocalKey');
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
    testStatus.textContent = t('apiSettings.testStatus.needKey');
    return;
  }
  if ((cfg.apiMode === 'text' || cfg.provider === 'custom' || cfg.connectionMode === 'proxy') && !cfg.apiUrl) {
    testStatus.className = 'field-hint error';
    testStatus.textContent = t('apiSettings.testStatus.needUrl');
    return;
  }
  if (cfg.apiMode !== 'text' && !cfg.model) {
    testStatus.className = 'field-hint error';
    testStatus.textContent = t('apiSettings.testStatus.needModel');
    return;
  }

  const TEST_TIMEOUT_MS = 60_000;
  let secondsLeft = TEST_TIMEOUT_MS / 1000;

  testConnectionBtn.disabled = true;
  testStatus.className = 'field-hint';
  testStatus.textContent = t('apiSettings.testStatus.checking', { seconds: secondsLeft });

  const controller = new AbortController();
  const countdownId = setInterval(() => {
    secondsLeft -= 1;
    if (secondsLeft > 0) {
      testStatus.textContent = t('apiSettings.testStatus.checking', { seconds: secondsLeft });
    }
  }, 1000);
  const timeoutId = setTimeout(() => controller.abort(), TEST_TIMEOUT_MS);

  const startedAt = performance.now();
  try {
    const req = buildRequest([{ role: 'user', text: 'Reply with one word: OK' }], cfg);
    const response = await apiFetch(req.url, {
      method: 'POST',
      headers: req.headers,
      body: req.body,
      signal: controller.signal
    });

    const tempMsg = { text: '' };
    const reply = await readApiResponse(response, req, tempMsg);
    const sec = ((performance.now() - startedAt) / 1000).toFixed(1);

    testStatus.className = 'field-hint ok';
    testStatus.textContent = t('apiSettings.testStatus.ok', { seconds: sec, reply: reply.trim().slice(0, 50) });
  } catch (err) {
    let msg;
    if (err.name === 'AbortError') {
      msg = t('apiSettings.testStatus.timeout');
    } else if (err.message === 'Failed to fetch') {
      msg = t('apiSettings.testStatus.corsOrUrl');
    } else {
      msg = err.message;
    }
    testStatus.className = 'field-hint error';
    testStatus.textContent = t('apiSettings.testStatus.error', { message: msg });
  } finally {
    clearInterval(countdownId);
    clearTimeout(timeoutId);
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

// Открытие окна настроек API (работает и с Home, и из Chats)
export function openSettingsModal() {
  const settings = getSettings();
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

export function initSettingsModal() {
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
    saveSettings(getFormSettings());
    settingsModal.classList.add('hidden');
  });

  // Переключение стриминга прямо из главного экрана сохраняется мгновенно
  apiStreamCheckbox.checked = getSettings().stream !== false;
  apiStreamCheckbox.addEventListener('change', () => {
    updateSetting('stream', apiStreamCheckbox.checked);
  });

  populateProviders();
}
