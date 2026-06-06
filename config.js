/**
 * Lumina AI — Configuration
 * DO NOT hardcode your API key here for production.
 * Use the Settings modal at runtime, or set it via localStorage.
 */
const CONFIG = {
  API_KEY: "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",                          // Leave blank — set via Settings UI
  API_URL: "https://openrouter.ai/api/v1/chat/completions",
  MODEL: "openai/gpt-4o-mini",          // OpenRouter model ID
  APP_NAME: "Lumina AI",
  APP_VERSION: "1.0.0",
  DEFAULT_SYSTEM_PROMPT:
    "You are Lumina AI, a brilliant, helpful, and friendly AI assistant. " +
    "You give clear, accurate, and thoughtful responses. " +
    "You use markdown formatting when it improves readability — " +
    "including code blocks with language identifiers, bullet lists, headings, and tables.",
  MAX_HISTORY_LENGTH: 40,               // Max messages sent as context
  STORAGE_KEYS: {
    API_KEY:   "lumina_api_key",
    SESSIONS:  "lumina_sessions",
    ACTIVE_ID: "lumina_active_session",
    THEME:     "lumina_theme",
  },
};
