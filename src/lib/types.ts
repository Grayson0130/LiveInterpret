// ── ASR config ────────────────────────────────────────────────────────────────
export type AsrProvider = 'openai-whisper' | 'dashscope' | 'groq'

export interface AsrConfig {
  provider: AsrProvider
  apiKey: string
  dashscopeModel: string
}

export const DEFAULT_ASR: AsrConfig = {
  provider: 'openai-whisper',
  apiKey: '',
  dashscopeModel: 'paraformer-realtime-v2',
}

export const ASR_PROVIDERS: Record<AsrProvider, { label: string; note: string }> = {
  'openai-whisper': { label: 'OpenAI Whisper', note: 'whisper-1' },
  'dashscope':      { label: 'DashScope ASR',  note: 'Paraformer / Qwen-ASR' },
  'groq':           { label: 'Groq Whisper',   note: 'whisper-large-v3-turbo' },
}

// ── MT config ─────────────────────────────────────────────────────────────────
export type MtProvider = 'openai' | 'dashscope' | 'anthropic'

export interface MtConfig {
  provider: MtProvider
  openaiBaseUrl: string
  openaiApiKey: string
  openaiModel: string
  anthropicApiKey: string
  anthropicModel: string
  dashscopeApiKey: string
  dashscopeModel: string
}

export const DEFAULT_MT: MtConfig = {
  provider: 'openai',
  openaiBaseUrl: 'https://api.openai.com/v1',
  openaiApiKey: '',
  openaiModel: 'gpt-4o-mini',
  anthropicApiKey: '',
  anthropicModel: 'claude-3-5-haiku-20241022',
  dashscopeApiKey: '',
  dashscopeModel: 'qwen-plus',
}

// ── TTS config ────────────────────────────────────────────────────────────────
export type TtsProvider = 'none' | 'openai-tts' | 'dashscope-tts'

export interface TtsConfig {
  provider: TtsProvider
  apiKey: string
  voice: string
}

export const DEFAULT_TTS: TtsConfig = {
  provider: 'none',
  apiKey: '',
  voice: 'alloy',
}

// ── Interpretation entry ──────────────────────────────────────────────────────
export interface InterpEntry {
  id: number
  timestamp: string        // HH:MM:SS
  sourceText: string
  translatedText: string
  audioUrl?: string        // TTS result blob URL
}

// ── Language options ──────────────────────────────────────────────────────────
export const LANGUAGES: Record<string, string> = {
  'zh':  '中文',
  'en':  'English',
  'ja':  '日本語',
  'ko':  '한국어',
  'fr':  'Français',
  'de':  'Deutsch',
  'es':  'Español',
  'pt':  'Português',
  'ru':  'Русский',
  'ar':  'العربية',
  'th':  'ไทย',
  'vi':  'Tiếng Việt',
}
