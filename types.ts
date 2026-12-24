
export type Genre = 'Pop' | 'R&B' | 'Hip-hop' | 'Synthwave' | 'Ballad' | 'Rock' | 'City Pop' | 'Electronic' | string;
export type SongLength = '2-3 min' | '3-4 min' | '4-5 min';
export type LanguageMode = 'Thai Only' | 'Thai-English Mix' | 'English Only';
export type SunoModel = 'v6.1' | 'v6.1-wild' | 'v6-mini';

export function normalizeSunoModel(value: unknown, fallback: SunoModel = 'v6.1'): SunoModel {
  if (value === 'v6.1' || value === 'v6.1-wild' || value === 'v6-mini') return value;
  if (value === 'v6-wild') return 'v6.1-wild';
  if (value === 'v6-pro' || value === 'v6') return 'v6.1';
  return fallback;
}

export interface SongIntentCard {
  speaker?: string;
  addressee?: string;
  scene?: string;
  unsaidSubtext?: string;
  emotionalArc?: string;
  concreteDetails?: string;
  coreLine?: string;
  mustNotBecome?: string;
}

export interface SoulGateScore {
  intent: string;
  story: string;
  emotionalArc: string;
  performance: string;
  humanTrace: string;
  technical: string;
  overallNote?: string;
}

export interface EnergyPlanStep {
  section: string;
  level: number;
  instruments: string;
  vocal: string;
}

export interface ValidationIssue {
  gate: 1 | 2 | 3 | 4 | 5 | 6;
  severity: 'info' | 'warning' | 'fixed';
  message: string;
}

export interface ValidationReport {
  passed: boolean;
  autoFixedCount: number;
  warningCount: number;
  styleLength: number;
  issues: ValidationIssue[];
}

export interface SunoGenerationSettings {
  model: SunoModel;
  vocalGender: 'Male' | 'Female' | 'Duet';
  durationMode: 'auto' | 'custom';
  durationSeconds: number;
  maxMode: boolean;
  weirdness: number;
  styleInfluence: number;
  audioInfluence: number;
  variety: number;
  personalize: boolean;
}

export interface SongInput {
  title?: string;
  artist: string;
  genre: Genre;
  moods: string[];
  length: SongLength;
  theme: string;
  language: LanguageMode;
  keywords: string[];
  vocalGender?: string;
  weirdness?: number;
  styleInfluence?: number;
  excludeStyles?: string;
  mode?: 'create' | 'tune' | 'complete';
  originalLyrics?: string;
  instructions?: string;
  sunoSettings?: SunoGenerationSettings;
  intentCard?: SongIntentCard;
}

export interface GeneratedLyric {
  id: string;
  title: string;
  stylePrompt: string;
  excludeStyles: string;
  vocalGender: string;
  weirdness: number;
  styleInfluence: number;
  content: string;
  publishContent?: string;
  systemContent?: string;
  songAnalysis?: string;
  intentCard?: SongIntentCard;
  energyPlan?: EnergyPlanStep[];
  identityAnchorSuggestion?: string;
  iterationTip?: string;
  soulGate?: SoulGateScore;
  validationReport?: ValidationReport;
  recommendedBpm?: number;
  recommendedModel?: SunoModel;
  recommendedMaxMode?: boolean;
  recommendedVariety?: number;
  recommendedDuration?: string;
  modelUsed?: string;
  timestamp: number;
  input: SongInput;
}

export interface UserPreferences {
  theme: 'dark' | 'light' | 'emerald' | 'sunset';
  fontSize: 'small' | 'medium' | 'large';
}

export interface AppState {
  currentLyric: GeneratedLyric | null;
  history: GeneratedLyric[];
  isGenerating: boolean;
  error: string | null;
}
