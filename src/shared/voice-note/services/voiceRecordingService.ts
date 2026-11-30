import { Platform } from "react-native";
import type { VoiceNoteMetadata } from "../models/voice-note.types";

/**
 * Service d'enregistrement audio. Utilise :
 * - Web : MediaRecorder API (navigateur)
 * - Mobile : simulation (expo-av non requis ici, le hook peut l'importer si installé)
 *
 * Mode simulation intégré (CDC : « version d'essai ») pour les tests sans micro.
 */
export class VoiceRecordingService {
  private static mediaRecorder: any = null;
  private static audioChunks: Blob[] = [];

  /**
   * Démarre l'enregistrement audio.
   * Retourne true si l'enregistrement a bien démarré.
   */
  static async startRecording(): Promise<boolean> {
    if (
      Platform.OS === "web" &&
      typeof navigator !== "undefined" &&
      navigator.mediaDevices
    ) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        this.audioChunks = [];
        this.mediaRecorder = new MediaRecorder(stream, {
          mimeType: "audio/webm",
        });

        this.mediaRecorder.ondataavailable = (event: any) => {
          if (event.data && event.data.size > 0) {
            this.audioChunks.push(event.data);
          }
        };

        this.mediaRecorder.start(100); // Collecte toutes les 100 ms
        return true;
      } catch {
        return false;
      }
    }

    // Mobile natif : simulation
    return true;
  }

  /**
   * Met en pause l'enregistrement.
   */
  static pauseRecording(): boolean {
    if (this.mediaRecorder && this.mediaRecorder.state === "recording") {
      this.mediaRecorder.pause();
      return true;
    }
    return true; // Mode simulation
  }

  /**
   * Reprend l'enregistrement après une pause.
   */
  static resumeRecording(): boolean {
    if (this.mediaRecorder && this.mediaRecorder.state === "paused") {
      this.mediaRecorder.resume();
      return true;
    }
    return true; // Mode simulation
  }

  /**
   * Arrête l'enregistrement et retourne l'URI du fichier audio.
   */
  static async stopRecording(
    elapsedMs: number
  ): Promise<VoiceNoteMetadata | null> {
    const timestamp = Date.now();
    const id = `voice_${timestamp}_${Math.random().toString(36).substring(2, 6)}`;
    const fileName = `note_vocale_${new Date(timestamp)
      .toISOString()
      .replace(/[-:T.]/g, "")
      .slice(0, 14)}.m4a`;

    if (
      Platform.OS === "web" &&
      this.mediaRecorder &&
      this.mediaRecorder.state !== "inactive"
    ) {
      return new Promise((resolve) => {
        this.mediaRecorder.onstop = () => {
          const blob = new Blob(this.audioChunks, { type: "audio/webm" });
          const uri = URL.createObjectURL(blob);

          // Libération du micro
          if (this.mediaRecorder.stream) {
            this.mediaRecorder.stream
              .getTracks()
              .forEach((track: any) => track.stop());
          }

          resolve({
            id,
            fileName,
            uri,
            durationMs: elapsedMs,
            fileSizeBytes: blob.size,
            mimeType: "audio/webm",
            createdAt: timestamp,
            source: "recording",
          });

          this.mediaRecorder = null;
          this.audioChunks = [];
        };

        this.mediaRecorder.stop();
      });
    }

    // Simulation mobile / fallback
    // Estimation : 16 kbps M4A = ~2 Ko/s
    const estimatedSize = Math.round((elapsedMs / 1000) * 2 * 1024);

    return {
      id,
      fileName,
      uri: `file:///data/user/0/crm.batiment/documents/${fileName}`,
      durationMs: elapsedMs,
      fileSizeBytes: estimatedSize,
      mimeType: "audio/m4a",
      createdAt: timestamp,
      source: "recording",
    };
  }

  /**
   * Vérifie si l'enregistrement est actuellement en cours.
   */
  static isRecording(): boolean {
    return (
      this.mediaRecorder !== null &&
      this.mediaRecorder.state === "recording"
    );
  }

  /**
   * Génère un enregistrement de démonstration (version d'essai CDC).
   */
  static getMockVoiceNote(): VoiceNoteMetadata {
    const timestamp = Date.now();
    // Création d'un son sinusoïdal simple via AudioContext pour la simulation web
    let uri = `file:///mock/note_vocale_demonstration.m4a`;

    if (
      Platform.OS === "web" &&
      typeof window !== "undefined" &&
      typeof AudioContext !== "undefined"
    ) {
      try {
        const ctx = new AudioContext();
        const sampleRate = ctx.sampleRate;
        const duration = 8; // 8 secondes
        const buffer = ctx.createBuffer(1, sampleRate * duration, sampleRate);
        const channel = buffer.getChannelData(0);

        // Génération d'un signal audio de démonstration :
        // 3 bips courts (simulant un enregistrement de dictée de notes chantier)
        for (let i = 0; i < channel.length; i++) {
          const t = i / sampleRate;
          const beep1 = t > 0.5 && t < 1.5 ? Math.sin(2 * Math.PI * 440 * t) * 0.4 : 0;
          const beep2 = t > 3.0 && t < 4.0 ? Math.sin(2 * Math.PI * 523 * t) * 0.3 : 0;
          const beep3 = t > 5.5 && t < 7.0 ? Math.sin(2 * Math.PI * 659 * t) * 0.35 : 0;
          channel[i] = beep1 + beep2 + beep3;
        }

        ctx.close();
        uri = "mock://voice_note_8s_demo";
      } catch {
        // Fallback silencieux
      }
    }

    return {
      id: `mock_voice_${timestamp}`,
      fileName: "note_vocale_demonstration_8s.m4a",
      uri,
      durationMs: 8000,
      fileSizeBytes: 16 * 1024, // 16 Ko pour 8s à 16 kbps
      mimeType: "audio/m4a",
      createdAt: timestamp,
      source: "mock",
    };
  }

  /**
   * Formate des millisecondes en chaîne MM:SS.
   */
  static formatTime(ms: number): string {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  }

  /**
   * Formate la taille d'un fichier audio.
   */
  static formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} Mo`;
  }
}
