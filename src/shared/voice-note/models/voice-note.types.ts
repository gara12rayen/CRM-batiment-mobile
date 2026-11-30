/**
 * Types et interfaces pour le module Note Vocale (Binôme 1B - Socle Outils Communs).
 * Enregistrement audio avec pause/reprise, limite de durée et lecteur de réécoute.
 */

export type RecordingState =
  | "idle"
  | "recording"
  | "paused"
  | "stopped"
  | "playing"
  | "play_paused";

export interface VoiceNoteMetadata {
  id: string;
  fileName: string;
  uri: string;
  durationMs: number;
  fileSizeBytes: number;
  mimeType: "audio/m4a" | "audio/wav" | "audio/webm" | "audio/mp4";
  createdAt: number;
  source: "recording" | "mock";
}

export interface RecordingProgress {
  elapsedMs: number;
  remainingMs: number;
  progressPercent: number;
  isOverLimit: boolean;
}

export interface PlaybackProgress {
  currentMs: number;
  totalMs: number;
  progressPercent: number;
}

export interface VoiceNoteOptions {
  maxDurationMs?: number; // Défaut 5 min = 300 000 ms
  autoStopAtLimit?: boolean;
  mockMode?: boolean;
}

export const DEFAULT_MAX_DURATION_MS = 5 * 60 * 1000; // 5 minutes
