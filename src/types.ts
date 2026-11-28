export type PersonaId = 'veralith' | 'lumenisra' | 'temporaex' | 'vitalorin';

export interface PersonaInfo {
  id: PersonaId;
  name: string;
  role: string;
  tagline: string;
  specialty: string;
  avatarUrl: string;
  accentClass: string;
  starterPrompts: string[];
}

export interface PersonaTurn {
  speaker: PersonaId;
  message: string;
}

export interface ChecklistStepDraft {
  stepNumber: number;
  title: string;
  timeBlock: string;
  deadline: string;
}

export interface SuggestedChecklist {
  goalTitle: string;
  steps: ChecklistStepDraft[];
}

export interface WellnessUpdate {
  waterAddedMl?: number;
  weightLoggedKg?: number;
  mealNote?: string;
  dailyCalorieTarget?: number;
  movementTarget?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  timestamp: string;
  userText?: string;
  turns?: PersonaTurn[];
  suggestedChecklist?: SuggestedChecklist;
  checklistApplied?: boolean;
  wellnessUpdate?: WellnessUpdate;
  wellnessApplied?: boolean;
  winCaptured?: string;
  crisisDetected?: boolean;
  error?: string;
}

export interface ScheduleTask {
  id: string;
  goalTitle: string;
  stepNumber: number;
  title: string;
  timeBlock: string;
  deadline: string;
  completed: boolean;
  createdAt: string;
}

export interface WeightEntry {
  id: string;
  date: string;
  weightKg: number;
  note?: string;
}

export interface MealEntry {
  id: string;
  time: string;
  description: string;
  quality: 'balanced' | 'light' | 'indulgent';
}

export interface WellnessState {
  currentWeightKg: number;
  targetWeightKg: number;
  waterMl: number;
  waterTargetMl: number;
  dailyCalorieTarget: number;
  movementTarget: string;
  movementCompleted: boolean;
  weightHistory: WeightEntry[];
  meals: MealEntry[];
}

export interface WinEntry {
  id: string;
  title: string;
  strengthUsed: string;
  date: string;
}

export type WorkspaceView = 'chat' | 'schedule' | 'wellness' | 'wins';
