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

const DEFAULT_STATE = {
  activeId: 'default',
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
    setStatus('Ошибка: нужен файл с расширением .json.', 'error');
    return;
  }

  try {
    const rawText = await file.text();
    const parsed = JSON.parse(rawText);

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      setStatus('Ошибка: внутри JSON должен быть объект пресета, а не список или текст.', 'error');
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
    setStatus('Ошибка: файл не является валидным JSON.', 'error');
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
  presetDeleteBtn.title = 'Удалить пресет';
}

function handlePresetDelete() {
  const activePreset = presetsState.items.find((p) => p.id === presetsState.activeId);
  if (!activePreset) return;

  if (activePreset.id === 'default') {
    resetDeleteConfirm();
    setStatus('Нельзя удалить стандартный пресет Default.', 'error');
    return;
  }

  // Первый клик — включаем красное подтверждение на 3 секунды
  if (!presetDeleteBtn.classList.contains('confirming')) {
    presetDeleteBtn.classList.add('confirming');
    presetDeleteBtn.textContent = 'Удалить?';
    presetDeleteBtn.title = 'Нажми ещё раз для удаления';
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

export function initPresets() {
  renderPresetSelect();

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

  presetGroupBtn.addEventListener('click', openGroupsModal);
  closePresetGroupsBtn.addEventListener('click', closeGroupsModal);

  // Закрытие окна групп по клику на затемнённый фон вокруг карточки
  presetGroupsModal.addEventListener('click', (event) => {
    if (event.target === presetGroupsModal) {
      closeGroupsModal();
    }
  });
}
