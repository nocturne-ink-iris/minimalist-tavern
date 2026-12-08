# V0.1
- Added API connection support: direct providers (native/proxy) and OpenAI-compatible endpoints;
- Added a streaming toggle.

# V0.2
- Added support for text completions (experimental);
- Added home page;
- Added workspace;
- Added presets;
- Added new feature: add a preset to the folder (experimental).

# V0.3
- Fix: fixed an error with proxy connections; 
- New: added a timeout and request reset for API connection tests in cases where the model fails to respond for more than a minute (with a live seconds countdown);
- New: added a Sort button with a quick-guide `?` icon in the Presets panel, and a clickable Preset Groups modal stub (with a close button and a "+ Create group" button);
- New: added functionality for importing, exporting, and deleting presets.

# V0.4
- New: added Context Size (tokens) input with quick `8k`–`128k` buttons and an "Unlock context size" toggle (clamps values to the endpoint limit unless unlocked);
- New: added Max Response Length (tokens) input;
- New: added Reasoning Effort dropdown (Minimal, Low, Medium, High, Max);
- New: added preset behavior toggles (Continue prefill, Squash system messages, Function calling with a 1–50 call limit, Inline media, Request reasoning) with `?` help icons;
- New: added bottom-centered "Prompts" and "Sampling" buttons in the Presets panel.

# V0.5
- New: added floating, draggable, minimizable windows for Prompts (`488×544`) and Sampling (`376×236`) that can be opened simultaneously, with GPU-accelerated dragging and a dimmed backdrop (auto-hides when minimized);
- New: added a fullscreen toggle for the Prompts window;
- New: added Sampling settings (Temperature, Top K, Top P, Frequency Penalty, Presence Penalty) with range hints, auto-clamping, `localStorage` persistence, and `?` help icons;
- New: added `?` help icons next to "API connections" and "Presets" in Workspace.

# V0.6
- New: added a responsive layout to the Prompts window — a single list panel in compact mode (`488×544`) and a side-by-side list + prompt description panel in fullscreen mode with independent scrolling;
- New: added a "Favorite prompts" button with a bookmark icon and a `?` help icon in the Prompts window header;
- New: added "Add prompt" (notebook icon) and "Add category" (folder icon with a `?` help icon) toolbar buttons in the Prompts list panel;
- New: added a "Quick pick" prompt selector with a `?` help icon and action buttons to add to the preset (`+`), remove from the current preset (`−`), and delete with a 3-second two-click confirmation (`×`);
- Refactor: split `style.css` into modular stylesheets under `css/` (`base.css`, `home.css`, `presets.css`, `floating-windows.css`, `prompts.css`, `chat.css`).

# V0.7
- New: added minimalist custom scrollbar styling across the application (`css/base.css`);
- New: populated the Prompts list with 12 default prompt entries (`Main prompt`, `Auxiliary prompt`, `Post-history instructions`, `Impersonation prompt`, `World Info (before)`, `Persona description`, `Character description`, `Character personality`, `Scenario`, `World Info (after)`, `Dialogue examples`, `Chat history`), `?` help icons, edit buttons, and grid row styling (`index.html`, `css/prompts.css`);
- New: added row-level prompt edit and 3-second two-click delete confirmation handlers in `js/ui/presets.js`;
- New: added an `i18n` localization foundation (`js/i18n.js`, `js/locales/en.js`) with `data-i18n` / `data-i18n-title` binding, placeholder formatting, and locale-aware number formatting, initialized in `js/main.js`;
- New: translated Workspace, Presets (including Preset Groups modal and dynamic status/error messages), Sampling, Prompts, floating window controls (`js/ui/floating-windows.js`), and API Settings (Chat & Text Completion across `js/ui/settings-modal.js`, `js/api/providers.js`, and `js/api/client.js`) to English as the default UI language (`<html lang="en">`);
- Change: removed the remove-from-preset (`−`) button from the Quick pick prompt selector and adjusted Prompts list alignment (`index.html`, `css/prompts.css`);
- Docs: added project `README.md`.
