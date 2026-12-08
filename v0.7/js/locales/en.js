export const en = {
  common: {
    close: 'Close',
    whatIsThis: 'What is this?',
    quickGuide: 'Quick guide'
  },
  workspace: {
    title: 'Workspace',
    apiConnections: 'API connections',
    presets: 'Presets'
  },
  presets: {
    selectTitle: 'Current preset',
    importTitle: 'Import preset',
    exportTitle: 'Export preset',
    deleteTitle: 'Delete preset',
    deleteConfirm: 'Delete?',
    deleteConfirmTitle: 'Click again to delete',
    save: 'Save',
    saveTitle: 'Save preset',
    rename: 'Rename',
    renameTitle: 'Rename preset',
    addToGroup: 'Add to group...',
    addToGroupTitle: 'Add preset to group',
    sort: 'Sort',
    sortTitle: 'Sort presets',
    unlockContext: 'Unlock context size',
    contextSize: 'Context size (tokens)',
    contextUnlocked: 'Limit unlocked (any value)',
    endpointLimit: 'Endpoint limit: {limit}',
    maxResponse: 'Max response length (tokens)',
    reasoningEffort: 'Reasoning effort',
    reasoningMinimal: 'Minimal',
    reasoningLow: 'Low',
    reasoningMedium: 'Medium',
    reasoningHigh: 'High',
    reasoningMax: 'Max',
    continuePrefill: 'Continue prefill',
    squashSystem: 'Squash system messages',
    functionCalling: 'Function calling (Tools)',
    functionCallingLimit: 'Call limit (1–50)',
    inlineMedia: 'Inline media',
    modelReasoning: 'Request reasoning',
    prompts: 'Prompts',
    sampling: 'Sampling',
    groupsEmpty: 'No groups created yet.',
    createGroup: '+ Create group',
    errors: {
      invalidExtension: 'Error: please select a .json file.',
      invalidPresetObject: 'Error: JSON must contain a preset object, not a list or plain text.',
      invalidJson: 'Error: file is not valid JSON.',
      cannotDeleteDefault: 'Cannot delete the Default preset.'
    }
  },
  floatingWindow: {
    minimize: 'Minimize',
    expand: 'Expand',
    fullscreen: 'Fullscreen',
    exitFullscreen: 'Normal size'
  },
  sampling: {
    title: 'Sampling',
    temperature: 'Temperature',
    topK: 'Top K',
    topP: 'Top P',
    frequencyPenalty: 'Frequency penalty',
    presencePenalty: 'Presence penalty'
  },
  promptsWindow: {
    title: 'Prompts',
    favorites: 'Favorite prompts',
    addPrompt: 'Add prompt',
    addCategory: 'Add category',
    quickPick: 'Quick pick',
    noPrompts: 'No prompts',
    addToPresetTitle: 'Add to preset',
    deletePromptTitle: 'Delete prompt',
    deleteForeverTitle: 'Delete prompt permanently',
    editTitle: 'Edit',
    items: {
      main: 'Main prompt',
      auxiliary: 'Auxiliary prompt',
      postHistory: 'Post-history instructions',
      impersonation: 'Impersonation prompt',
      worldInfoBefore: 'World Info (before)',
      personaDescription: 'Persona description',
      charDescription: 'Character description',
      charPersonality: 'Character personality',
      scenario: 'Scenario',
      worldInfoAfter: 'World Info (after)',
      dialogueExamples: 'Dialogue examples',
      chatHistory: 'Chat history'
    }
  },
  apiSettings: {
    title: 'API settings',
    apiMode: 'API mode',
    provider: 'Provider',
    connection: 'Connection',
    direct: 'Direct',
    proxy: 'Proxy',
    model: 'Model',
    refreshModelsTitle: 'Fetch models from API',
    promptTemplate: 'Prompt template',
    test: 'Test',
    save: 'Save',
    manualPromptText: 'Enter manually (or click ↻)...',
    manualPromptChat: 'Enter manually...',
    providers: {
      customChat: 'Custom (OpenAI-compatible)'
    },
    placeholders: {
      modelId: 'model ID',
      optionalCurrent: 'optional (current model)',
      loadedModelId: 'loaded model ID',
      optional: 'optional',
      modelIdOptional: 'model ID (optional)',
      optionalLocalKey: 'optional for local servers'
    },
    modelsStatus: {
      needUrl: 'Enter API URL first.',
      needKey: 'Enter API Key first to load models.',
      loading: 'Loading models...',
      httpError: 'Error {status}',
      emptyList: 'Server returned an empty list.',
      loaded: 'Models loaded: {count}',
      loadFailed: 'Failed to load: {message}'
    },
    testStatus: {
      needKey: 'Enter API Key first.',
      needUrl: 'Enter URL first.',
      needModel: 'Select or enter a model first.',
      checking: 'Testing connection... ({seconds}s)',
      ok: 'OK ({seconds}s): {reply}',
      timeout: 'Model did not respond within 60 seconds; request aborted.',
      corsOrUrl: 'Failed to fetch (possible CORS issue or invalid URL)',
      error: 'Error: {message}'
    }
  },
  apiClient: {
    emptyResponse: 'Model returned an empty response.',
    serverError: 'Server error: {status}'
  }
};
