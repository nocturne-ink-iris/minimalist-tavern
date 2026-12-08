import { t } from '../i18n.js';

const presetPromptsBtn = document.getElementById('preset-prompts-btn');
const presetSamplingBtn = document.getElementById('preset-sampling-btn');
const promptsWindow = document.getElementById('prompts-window');
const samplingWindow = document.getElementById('sampling-window');
const floatingBackdrop = document.getElementById('floating-backdrop');

let topZIndex = 30;

function updateBackdrop() {
  const windows = [promptsWindow, samplingWindow];
  const hasExpandedOpenWindow = windows.some(
    (win) => !win.classList.contains('hidden') && !win.classList.contains('minimized')
  );
  floatingBackdrop.classList.toggle('hidden', !hasExpandedOpenWindow);
}

function bringToFront(win) {
  topZIndex += 1;
  win.style.zIndex = String(topZIndex);
}

function clampPosition(left, top, win) {
  const maxLeft = Math.max(0, window.innerWidth - win.offsetWidth);
  const maxTop = Math.max(0, window.innerHeight - 44);
  return {
    left: Math.min(Math.max(0, left), maxLeft),
    top: Math.min(Math.max(0, top), maxTop)
  };
}

const EXPAND_ICON_SVG = `
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <polyline points="15 3 21 3 21 9"></polyline>
    <polyline points="9 21 3 21 3 15"></polyline>
    <line x1="21" y1="3" x2="14" y2="10"></line>
    <line x1="3" y1="21" x2="10" y2="14"></line>
  </svg>
`;

const COLLAPSE_ICON_SVG = `
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <polyline points="4 14 10 14 10 20"></polyline>
    <polyline points="20 10 14 10 14 4"></polyline>
    <line x1="14" y1="10" x2="21" y2="3"></line>
    <line x1="3" y1="21" x2="10" y2="14"></line>
  </svg>
`;

function setupFloatingWindow(win, triggerBtn, getDefaultPosition) {
  const header = win.querySelector('.floating-window-header');
  const minBtn = win.querySelector('[data-action="minimize"]');
  const fullscreenBtn = win.querySelector('[data-action="fullscreen"]');
  const closeBtn = win.querySelector('[data-action="close"]');
  let hasBeenPositioned = false;
  let posX = 0;
  let posY = 0;

  function applyPosition(left, top) {
    const clamped = clampPosition(left, top, win);
    posX = clamped.left;
    posY = clamped.top;
    win.style.transform = `translate3d(${posX}px, ${posY}px, 0)`;
  }

  function setFullscreen(enabled) {
    if (!fullscreenBtn) return;
    win.classList.toggle('fullscreen', enabled);
    fullscreenBtn.innerHTML = enabled ? COLLAPSE_ICON_SVG : EXPAND_ICON_SVG;
    fullscreenBtn.title = enabled ? t('floatingWindow.exitFullscreen') : t('floatingWindow.fullscreen');
    if (enabled) {
      win.classList.remove('minimized');
      minBtn.textContent = '−';
      minBtn.title = t('floatingWindow.minimize');
      bringToFront(win);
    }
  }

  function openWindow() {
    const wasHidden = win.classList.contains('hidden');
    win.classList.remove('hidden');
    win.classList.remove('minimized');
    minBtn.textContent = '−';
    minBtn.title = t('floatingWindow.minimize');

    if (wasHidden && !hasBeenPositioned) {
      const pos = getDefaultPosition(win);
      applyPosition(pos.left, pos.top);
      hasBeenPositioned = true;
    }

    bringToFront(win);
    updateBackdrop();
  }

  triggerBtn.addEventListener('click', openWindow);

  // Клик в любую часть окна поднимает его поверх остальных
  win.addEventListener('pointerdown', () => {
    bringToFront(win);
  });

  minBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    if (win.classList.contains('fullscreen')) {
      setFullscreen(false);
    }
    const isMinimized = win.classList.toggle('minimized');
    minBtn.textContent = isMinimized ? '+' : '−';
    minBtn.title = isMinimized ? t('floatingWindow.expand') : t('floatingWindow.minimize');
    updateBackdrop();
  });

  if (fullscreenBtn) {
    fullscreenBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      setFullscreen(!win.classList.contains('fullscreen'));
      updateBackdrop();
    });
  }

  closeBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    setFullscreen(false);
    win.classList.add('hidden');
    win.classList.remove('minimized');
    minBtn.textContent = '−';
    minBtn.title = t('floatingWindow.minimize');
    updateBackdrop();
  });

  // Перетаскивание окна за верхнюю шапку
  header.addEventListener('pointerdown', (event) => {
    if (event.target.closest('button')) return;
    if (win.classList.contains('fullscreen')) return;

    event.preventDefault();
    bringToFront(win);

    const startMouseX = event.clientX;
    const startMouseY = event.clientY;
    const startX = posX;
    const startY = posY;

    function onPointerMove(moveEvent) {
      applyPosition(
        startX + (moveEvent.clientX - startMouseX),
        startY + (moveEvent.clientY - startMouseY)
      );
    }

    function onPointerUp() {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    }

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  });
}

export function initFloatingWindows() {
  setupFloatingWindow(promptsWindow, presetPromptsBtn, (win) => ({
    left: Math.round((window.innerWidth - win.offsetWidth - 376 - 24) / 2),
    top: Math.round((window.innerHeight - win.offsetHeight) / 2)
  }));

  setupFloatingWindow(samplingWindow, presetSamplingBtn, (win) => ({
    left: Math.round((window.innerWidth + 488 - win.offsetWidth + 24) / 2),
    top: Math.round((window.innerHeight - win.offsetHeight) / 2)
  }));
}
