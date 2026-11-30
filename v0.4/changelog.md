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
