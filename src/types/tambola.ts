// Core Tambola Types
export type TambolaNumber = number | null;
export type TambolaRow = [TambolaNumber, TambolaNumber, TambolaNumber, TambolaNumber, TambolaNumber, TambolaNumber, TambolaNumber, TambolaNumber, TambolaNumber];
export type TambolaGrid = [TambolaRow, TambolaRow, TambolaRow];

export type TambolaTicket = {
  id: string;
  grid: TambolaGrid;
  generatedAt: Date;
  metadata?: {
    luckyNumbers?: number[];
    theme?: string;
    aiGenerated?: boolean;
  };
};

export type TicketGenerationOptions = {
  luckyNumbers?: number[];
  theme?: string;
  useAISmart?: boolean;
  auspiciousWeight?: number; // Weight for culturally significant numbers
};

// Number Picker Types
export type NumberPickerState = {
  availableNumbers: number[];
  calledNumbers: number[];
  currentNumber: number | null;
  gameStarted: boolean;
};

export type CallHistory = {
  number: number;
  timestamp: Date;
  language?: string;
  voiceEnabled?: boolean;
};

// Voice System Types
export type VoiceLanguage = 'en' | 'hi' | 'te';

export type VoiceSettings = {
  enabled: boolean;
  language: VoiceLanguage;
  volume: number; // 0-1
  rate: number; // 0.1-2
  pitch: number; // 0-2
};

export type VoiceAnnouncement = {
  number: number;
  text: string;
  language: VoiceLanguage;
  timestamp: Date;
};

// Cultural adaptations for different languages
export type CulturalNumberMap = {
  [key: number]: {
    en: string;
    hi: string;
    te: string;
  };
};

// AI Commentary Types
export type AICommentary = {
  trigger: 'number_called' | 'pattern_detected' | 'game_milestone';
  message: string;
  language: VoiceLanguage;
  priority: 'low' | 'medium' | 'high';
};

// Serenity Mode Types
export type EnvironmentalData = {
  ambientLight?: number; // lux
  noiseLevel?: number; // decibels
  heartRate?: number; // bpm
  timestamp: Date;
};

export type SerenitySettings = {
  enabled: boolean;
  adaptationLevel: 'subtle' | 'moderate' | 'strong';
  sensors: {
    ambientLight: boolean;
    microphone: boolean;
    camera: boolean; // for heart rate detection
  };
};

export type AdaptiveChanges = {
  colorPalette?: {
    primary: string;
    accent: string;
    background: string;
  };
  animationSpeed?: number; // multiplier, 0.5 = half speed
  contrast?: number; // multiplier, 1.2 = 20% more contrast
  blur?: boolean; // reduce sharp edges
};

// Game State Types
export type GameSession = {
  id: string;
  startedAt: Date;
  endedAt?: Date;
  totalNumbers: number;
  calledNumbers: number[];
  tickets: TambolaTicket[];
  settings: {
    voice: VoiceSettings;
    serenity: SerenitySettings;
  };
};

// Analytics Types
export type GameAnalytics = {
  sessionId: string;
  duration: number; // milliseconds
  numbersPerMinute: number;
  mostFrequentPatterns: string[];
  voiceUsage: {
    enabled: boolean;
    language: VoiceLanguage;
    announcementCount: number;
  };
  accessibilityFeatures: {
    reducedMotion: boolean;
    highContrast: boolean;
    serenityMode: boolean;
  };
};

// Settings Types
export type AppSettings = {
  theme: 'light' | 'dark' | 'auto';
  voice: VoiceSettings;
  serenity: SerenitySettings;
  game: {
    autoMark: boolean;
    hapticFeedback: boolean;
    keyboardShortcuts: boolean;
  };
  accessibility: {
    reducedMotion: boolean;
    highContrast: boolean;
    screenReader: boolean;
  };
};

// API Types for external services
export type ElevenLabsOptions = {
  voiceId: string;
  stability: number;
  similarityBoost: number;
  style: number;
};

export type AIServiceOptions = {
  provider: 'openai' | 'gemini' | 'local';
  model: string;
  temperature: number;
  maxTokens: number;
};

// Error Types
export type TambolaError = {
  code: 'GENERATION_FAILED' | 'VOICE_UNAVAILABLE' | 'SENSOR_ACCESS_DENIED' | 'NETWORK_ERROR';
  context?: Record<string, unknown>;
} & Error;

// Utility Types
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

// Constants
export const TAMBOLA_CONSTANTS = {
  GRID_SIZE: { rows: 3, cols: 9 } as const,
  NUMBER_RANGE: { min: 1, max: 90 } as const,
  NUMBERS_PER_ROW: 5,
  BLANKS_PER_ROW: 4,
  COLUMN_RANGES: [
    [1, 9], // Column 0
    [10, 19], // Column 1
    [20, 29], // Column 2
    [30, 39], // Column 3
    [40, 49], // Column 4
    [50, 59], // Column 5
    [60, 69], // Column 6
    [70, 79], // Column 7
    [80, 90], // Column 8
  ] as const,
  MAX_TICKETS_PER_GENERATION: 6,
  AUSPICIOUS_NUMBERS: {
    telangana: [7, 9, 11, 21, 27, 42, 51, 63, 77, 84],
    indian: [7, 9, 11, 21, 27, 33, 42, 51, 63, 77],
  } as const,
} as const;

export default TAMBOLA_CONSTANTS;
