// Готовые адреса и актуальные списки моделей для провайдеров (Chat Completion)
// Всё, что ты добавишь сюда, автоматически появится в выпадающем списке в интерфейсе
export const PROVIDER_PRESETS = {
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
    label: 'Custom (OpenAI-compatible)',
    labelKey: 'apiSettings.providers.customChat',
    url: '',
    modelsUrl: '',
    models: [],
    placeholder: 'model ID',
    placeholderKey: 'apiSettings.placeholders.modelId'
  }
};

// Готовые адреса локальных серверов для режима Text Completion (/v1/completions)
export const TEXT_PROVIDER_PRESETS = {
  koboldcpp: {
    label: 'KoboldCpp',
    url: 'http://127.0.0.1:5001/v1/completions',
    modelsUrl: 'http://127.0.0.1:5001/v1/models',
    models: [],
    placeholder: 'optional (current model)',
    placeholderKey: 'apiSettings.placeholders.optionalCurrent'
  },
  llamacpp: {
    label: 'llama.cpp (llama-server)',
    url: 'http://127.0.0.1:8080/v1/completions',
    modelsUrl: 'http://127.0.0.1:8080/v1/models',
    models: [],
    placeholder: 'optional (current model)',
    placeholderKey: 'apiSettings.placeholders.optionalCurrent'
  },
  lmstudio: {
    label: 'LM Studio',
    url: 'http://127.0.0.1:1234/v1/completions',
    modelsUrl: 'http://127.0.0.1:1234/v1/models',
    models: [],
    placeholder: 'loaded model ID',
    placeholderKey: 'apiSettings.placeholders.loadedModelId'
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
    placeholder: 'optional',
    placeholderKey: 'apiSettings.placeholders.optional'
  },
  custom: {
    label: 'Custom (/v1/completions)',
    url: '',
    modelsUrl: '',
    models: [],
    placeholder: 'model ID (optional)',
    placeholderKey: 'apiSettings.placeholders.modelIdOptional'
  }
};

// Шаблоны склейки переписки в одну строку для Text Completion
export const PROMPT_TEMPLATES = {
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

// Возвращает набор пресетов под выбранный режим API
export function getPresetsForMode(apiMode = 'chat') {
  return apiMode === 'text' ? TEXT_PROVIDER_PRESETS : PROVIDER_PRESETS;
}
