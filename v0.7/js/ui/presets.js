import { getNumberLocale, t } from '../i18n.js';

const STORAGE_KEY = 'mt_presets';

const presetSelect = document.getElementById('preset-select');
const presetImportBtn = document.getElementById('preset-import-btn');
const presetImportInput = document.getElementById('preset-import-input');
const presetExportBtn = document.getElementById('preset-export-btn');
const presetDeleteBtn = document.getElementById('preset-delete-btn');
const presetsStatus = document.getElementById('presets-status');
const presetGroupBtn = document.getElementById('preset-group-btn');
const presetGroupsModal = document.getElementById('preset-groups-modal');
const closePresetGroupsBtn = document.getElementById('close-preset-groups-btn');
const contextUnlockedCheckbox = document.getElementById('context-unlocked-checkbox');
const contextLimitHint = document.getElementById('context-limit-hint');
const contextSizeInput = document.getElementById('context-size-input');
const maxResponseInput = document.getElementById('max-response-input');
const contextChipButtons = document.querySelectorAll('.context-chip-btn');
const presetFlagCheckboxes = document.querySelectorAll('[data-flag]');
const functionCallingLimitRow = document.getElementById('function-calling-limit-row');
const functionCallingLimitInput = document.getElementById('function-calling-limit-input');
const reasoningEffortSelect = document.getElementById('reasoning-effort-select');
const samplingInputs = document.querySelectorAll('[data-sampling]');
const promptQuickSelect = document.getElementById('prompt-quick-select');
const promptQuickDeleteBtn = document.getElementById('prompt-quick-delete-btn');
const promptsList = document.getElementById('prompts-list');
const promptsDetailPanel = document.getElementById('prompt-detail-panel');

const DEFAULT_ENDPOINT_CONTEXT_LIMIT = 131072;

const DEFAULT_STATE = {
  activeId: 'default',
  contextSize: 32768,
  maxResponseTokens: 4096,
  unlockedContext: false,
  functionCallingLimit: 5,
  reasoningEffort: 'medium',
  sampling: {
    temperature: 1,
    topK: 0,
    topP: 1,
    frequencyPenalty: 0,
    presencePenalty: 0
  },
  flags: {
    continuePrefill: false,
    squashSystem: false,
    functionCalling: false,
    inlineMedia: false,
    modelReasoning: false
  },
  items: [
    { id: 'default', name: 'Default', groupId: null, data: {} }
  ]
};

function loadPresetsState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(saved);
    if (!parsed || !Array.isArray(parsed.items) || parsed.items.length === 0) {
      return structuredClone(DEFAULT_STATE);
    }
    return parsed;
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

let presetsState = loadPresetsState();

function savePresetsState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(presetsState));
}

function setStatus(text, type = '') {
  presetsStatus.textContent = text;
  presetsStatus.className = type ? `field-hint ${type}` : 'field-hint';
}

function renderPresetSelect() {
  presetSelect.innerHTML = '';
  for (const preset of presetsState.items) {
    const option = document.createElement('option');
    option.value = preset.id;
    option.textContent = preset.name;
    presetSelect.appendChild(option);
  }
  presetSelect.value = presetsState.activeId;
}

async function handlePresetImport(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  if (!file.name.toLowerCase().endsWith('.json')) {
    setStatus(t('presets.errors.invalidExtension'), 'error');
    return;
  }

  try {
    const rawText = await file.text();
    const parsed = JSON.parse(rawText);

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      setStatus(t('presets.errors.invalidPresetObject'), 'error');
      return;
    }

    const fallbackName = file.name.replace(/\.json$/i, '').trim() || 'Imported Preset';
    const name = (typeof parsed.name === 'string' && parsed.name.trim())
      ? parsed.name.trim()
      : fallbackName;

    const newPreset = {
      id: `preset_${Date.now()}`,
      name,
      groupId: null,
      data: parsed
    };

    presetsState.items.push(newPreset);
    presetsState.activeId = newPreset.id;
    savePresetsState();
    renderPresetSelect();
    setStatus('');
  } catch {
    setStatus(t('presets.errors.invalidJson'), 'error');
  }
}

function handlePresetExport() {
  const activePreset = presetsState.items.find((p) => p.id === presetsState.activeId);
  if (!activePreset) return;

  const safeName = activePreset.name.replace(/[<>:"/\\|?*]+/g, '_').trim() || 'preset';
  const jsonText = JSON.stringify(activePreset.data ?? {}, null, 2);
  const blob = new Blob([jsonText], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `${safeName}.json`;
  link.click();

  URL.revokeObjectURL(url);
}

const DELETE_ICON_HTML = presetDeleteBtn.innerHTML;
let deleteConfirmTimer = null;

function resetDeleteConfirm() {
  if (deleteConfirmTimer) {
    clearTimeout(deleteConfirmTimer);
    deleteConfirmTimer = null;
  }
  presetDeleteBtn.classList.remove('confirming');
  presetDeleteBtn.innerHTML = DELETE_ICON_HTML;
  presetDeleteBtn.title = t('presets.deleteTitle');
}

const PROMPT_DELETE_ICON_HTML = promptQuickDeleteBtn.innerHTML;
let promptDeleteConfirmTimer = null;

function resetPromptDeleteConfirm() {
  if (promptDeleteConfirmTimer) {
    clearTimeout(promptDeleteConfirmTimer);
    promptDeleteConfirmTimer = null;
  }
  promptQuickDeleteBtn.classList.remove('confirming');
  promptQuickDeleteBtn.innerHTML = PROMPT_DELETE_ICON_HTML;
  promptQuickDeleteBtn.title = t('promptsWindow.deletePromptTitle');
}

function handlePromptQuickDelete() {
  if (!promptQuickDeleteBtn.classList.contains('confirming')) {
    promptQuickDeleteBtn.classList.add('confirming');
    promptQuickDeleteBtn.textContent = t('presets.deleteConfirm');
    promptQuickDeleteBtn.title = t('presets.deleteConfirmTitle');
    promptDeleteConfirmTimer = setTimeout(resetPromptDeleteConfirm, 3000);
    return;
  }

  // Второй клик — подтверждено (само удаление добавим, когда подключим список промптов)
  resetPromptDeleteConfirm();
}

let activeRowDeleteBtn = null;
let activeRowDeleteIconHtml = '';
let activeRowDeleteTimer = null;

function resetRowDeleteConfirm() {
  if (activeRowDeleteTimer) {
    clearTimeout(activeRowDeleteTimer);
    activeRowDeleteTimer = null;
  }
  if (activeRowDeleteBtn) {
    activeRowDeleteBtn.classList.remove('confirming');
    activeRowDeleteBtn.innerHTML = activeRowDeleteIconHtml;
    activeRowDeleteBtn.title = t('promptsWindow.deleteForeverTitle');
    activeRowDeleteBtn = null;
    activeRowDeleteIconHtml = '';
  }
}

function handlePromptRowDelete(deleteBtn) {
  if (activeRowDeleteBtn === deleteBtn && deleteBtn.classList.contains('confirming')) {
    // Второй клик — подтверждено (реальное удаление подключим вместе с данными промптов)
    resetRowDeleteConfirm();
    return;
  }

  resetRowDeleteConfirm();
  activeRowDeleteBtn = deleteBtn;
  activeRowDeleteIconHtml = deleteBtn.innerHTML;
  deleteBtn.classList.add('confirming');
  deleteBtn.textContent = t('presets.deleteConfirm');
  deleteBtn.title = t('presets.deleteConfirmTitle');
  activeRowDeleteTimer = setTimeout(resetRowDeleteConfirm, 3000);
}

function openPromptEditor(editBtn) {
  const row = editBtn.closest('.prompt-item-row') 
  const titleBtn = row?.querySelector('.prompt-item-btn');
  if (!titleBtn) return;

  const heading = document.createElement('h2');
  heading.className = 'prompt-detail-title';
  heading.textContent = titleBtn.textContent.trim();

  promptsDetailPanel.replaceChildren(heading);
}

function handlePresetDelete() {
  const activePreset = presetsState.items.find((p) => p.id === presetsState.activeId);
  if (!activePreset) return;

  if (activePreset.id === 'default') {
    resetDeleteConfirm();
    setStatus(t('presets.errors.cannotDeleteDefault'), 'error');
    return;
  }

  // Первый клик — включаем красное подтверждение на 3 секунды
  if (!presetDeleteBtn.classList.contains('confirming')) {
    presetDeleteBtn.classList.add('confirming');
    presetDeleteBtn.textContent = t('presets.deleteConfirm');
    presetDeleteBtn.title = t('presets.deleteConfirmTitle');
    deleteConfirmTimer = setTimeout(resetDeleteConfirm, 3000);
    return;
  }

  // Второй клик — удаляем без всплывающих окон
  resetDeleteConfirm();
  presetsState.items = presetsState.items.filter((p) => p.id !== activePreset.id);
  presetsState.activeId = presetsState.items[0].id;
  savePresetsState();
  renderPresetSelect();
  setStatus('');
}

function openGroupsModal() {
  presetGroupsModal.classList.remove('hidden');
}

function closeGroupsModal() {
  presetGroupsModal.classList.add('hidden');
}

function getEndpointContextLimit() {
  return DEFAULT_ENDPOINT_CONTEXT_LIMIT;
}

function clampContextValue(rawValue, unlocked) {
  const num = Math.floor(Number(rawValue));
  if (!Number.isFinite(num) || num < 1) return 1;
  if (!unlocked) {
    return Math.min(num, getEndpointContextLimit());
  }
  return num;
}

function renderContextControls() {
  const unlocked = Boolean(presetsState.unlockedContext);
  const limit = getEndpointContextLimit();
  const value = clampContextValue(presetsState.contextSize || 32768, unlocked);

  presetsState.contextSize = value;
  contextUnlockedCheckbox.checked = unlocked;
  contextSizeInput.value = value;
  maxResponseInput.value = presetsState.maxResponseTokens || 4096;
  contextSizeInput.max = unlocked ? '' : String(limit);
  contextLimitHint.textContent = unlocked
    ? t('presets.contextUnlocked')
    : t('presets.endpointLimit', { limit: limit.toLocaleString(getNumberLocale()) });

  for (const btn of contextChipButtons) {
    const chipVal = Number(btn.dataset.context);
    btn.disabled = !unlocked && chipVal > limit;
    btn.classList.toggle('active', value === chipVal);
  }

  const flags = presetsState.flags || {};
  for (const checkbox of presetFlagCheckboxes) {
    checkbox.checked = Boolean(flags[checkbox.dataset.flag]);
  }

  functionCallingLimitRow.classList.toggle('hidden', !flags.functionCalling);
  const fcLimit = Math.min(50, Math.max(1, Math.floor(Number(presetsState.functionCallingLimit) || 5)));
  presetsState.functionCallingLimit = fcLimit;
  functionCallingLimitInput.value = fcLimit;

  reasoningEffortSelect.value = presetsState.reasoningEffort || 'medium';

  const sampling = { ...DEFAULT_STATE.sampling, ...(presetsState.sampling || {}) };
  presetsState.sampling = sampling;
  for (const input of samplingInputs) {
    const key = input.dataset.sampling;
    input.value = sampling[key];
  }
}

function applyContextValue(nextValue) {
  presetsState.contextSize = clampContextValue(nextValue, presetsState.unlockedContext);
  savePresetsState();
  renderContextControls();
}

export function initPresets() {
  renderPresetSelect();
  renderContextControls();

  presetSelect.addEventListener('change', () => {
    resetDeleteConfirm();
    presetsState.activeId = presetSelect.value;
    savePresetsState();
  });

  presetImportBtn.addEventListener('click', () => {
    presetImportInput.value = '';
    presetImportInput.click();
  });

  presetImportInput.addEventListener('change', handlePresetImport);
  presetExportBtn.addEventListener('click', handlePresetExport);
  presetDeleteBtn.addEventListener('click', handlePresetDelete);
  promptQuickDeleteBtn.addEventListener('click', handlePromptQuickDelete);
  promptQuickSelect.addEventListener('change', resetPromptDeleteConfirm);
  
  promptsList.addEventListener('click', (event) => {
    const deleteBtn = event.target.closest('[data-prompt-action="delete"]');
    if (deleteBtn) {
      handlePromptRowDelete(deleteBtn);
      return;
    }

    const editBtn = event.target.closest('[data-prompt-action="edit"]');
    if (editBtn) {
      openPromptEditor(editBtn)
    }
  });

  presetGroupBtn.addEventListener('click', openGroupsModal);
  closePresetGroupsBtn.addEventListener('click', closeGroupsModal);

  // Закрытие окна групп по клику на затемнённый фон вокруг карточки
  presetGroupsModal.addEventListener('click', (event) => {
    if (event.target === presetGroupsModal) {
      closeGroupsModal();
    }
  });

  contextUnlockedCheckbox.addEventListener('change', () => {
    presetsState.unlockedContext = contextUnlockedCheckbox.checked;
    applyContextValue(contextSizeInput.value);
  });

  contextSizeInput.addEventListener('change', () => {
    applyContextValue(contextSizeInput.value);
  });

  maxResponseInput.addEventListener('change', () => {
    const num = Math.floor(Number(maxResponseInput.value));
    presetsState.maxResponseTokens = (Number.isFinite(num) && num >= 1) ? num : 1;
    maxResponseInput.value = presetsState.maxResponseTokens;
    savePresetsState();
  });

  for (const btn of contextChipButtons) {
    btn.addEventListener('click', () => {
      applyContextValue(btn.dataset.context);
    });
  }

  for (const checkbox of presetFlagCheckboxes) {
    checkbox.addEventListener('change', () => {
      if (!presetsState.flags) {
        presetsState.flags = { ...DEFAULT_STATE.flags };
      }
      presetsState.flags[checkbox.dataset.flag] = checkbox.checked;
      savePresetsState();
      if (checkbox.dataset.flag === 'functionCalling') {
        functionCallingLimitRow.classList.toggle('hidden', !checkbox.checked);
      }
    });
  }

  functionCallingLimitInput.addEventListener('change', () => {
    const raw = Math.floor(Number(functionCallingLimitInput.value));
    const clamped = Number.isFinite(raw) ? Math.min(50, Math.max(1, raw)) : 5;
    presetsState.functionCallingLimit = clamped;
    functionCallingLimitInput.value = clamped;
    savePresetsState();
  });

  reasoningEffortSelect.addEventListener('change', () => {
    presetsState.reasoningEffort = reasoningEffortSelect.value;
    savePresetsState();
  });

  for (const input of samplingInputs) {
    input.addEventListener('change', () => {
      const key = input.dataset.sampling;
      const min = Number(input.min);
      const max = Number(input.max);
      const fallback = DEFAULT_STATE.sampling[key];
      const raw = Number(input.value);
      let clamped = Number.isFinite(raw) ? Math.min(max, Math.max(min, raw)) : fallback;
      if (key === 'topK') {
        clamped = Math.round(clamped);
      }
      presetsState.sampling[key] = clamped;
      input.value = clamped;
      savePresetsState();
    });
  }
}
