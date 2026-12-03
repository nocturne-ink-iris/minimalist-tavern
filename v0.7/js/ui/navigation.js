import { openSettingsModal } from './settings-modal.js';
import { focusChatInput } from './chat.js';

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

// Переключение между гостевой страницей и экраном чата
export function showHome() {
  chatView.classList.add('hidden');
  homeView.classList.remove('hidden');
}

export function showChat() {
  homeView.classList.add('hidden');
  chatView.classList.remove('hidden');
  focusChatInput();
}

// Открытие и закрытие Workspace поверх Home
export function openWorkspace() {
  workspaceModal.classList.remove('hidden');
}

export function closeWorkspace() {
  workspaceModal.classList.add('hidden');
}

export function initNavigation() {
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
}
