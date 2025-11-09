
export type AppScreen = 'dashboard' | 'analytics' | 'settings';
export type Screen = 'auth' | 'splash' | AppScreen | 'call' | 'feedback' | 'pricing' | 'demo-call';

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Personality {
  id: string;
  name: string;
  description: string;
  systemPrompt: string;
}

export interface CallFeedback {
  confidence: number;
  clarity: number;
  emotionalStability: number;
  summary: string;
  strengths: string[];
}

export interface TranscriptionEntry {
  speaker: 'user' | 'ai';
  text: string;
}

export interface CallSummary {
  id: string;
  personality: Personality;
  date: Date;
  duration: number; // in seconds
  feedback: CallFeedback;
  transcript: TranscriptionEntry[];
}

// FIX: Export the CalculatorHistoryEntry type to be used in CalculatorScreen.tsx.
export interface CalculatorHistoryEntry {
  expression: string;
  result: string;
}