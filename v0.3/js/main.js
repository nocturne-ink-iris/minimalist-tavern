import { initChat } from './ui/chat.js';
import { initSettingsModal } from './ui/settings-modal.js';
import { initNavigation } from './ui/navigation.js';
import { initPresets } from './ui/presets.js';

// Запускаем все модули интерфейса при открытии страницы
initSettingsModal();
initNavigation();
initPresets();
initChat();
