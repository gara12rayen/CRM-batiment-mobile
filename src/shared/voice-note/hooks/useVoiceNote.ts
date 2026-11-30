import { useState, useCallback, useRef, useEffect } from "react";
import type {
  PlaybackProgress,
  RecordingProgress,
  RecordingState,
  VoiceNoteMetadata,
  VoiceNoteOptions,
} from "../models/voice-note.types";
import { DEFAULT_MAX_DURATION_MS } from "../models/voice-note.types";
import { VoiceRecordingService } from "../services/voiceRecordingService";

export function useVoiceNote(options: VoiceNoteOptions = {}) {
  const maxDurationMs = options.maxDurationMs || DEFAULT_MAX_DURATION_MS;
  const autoStop = options.autoStopAtLimit !== false;

  const [state, setState] = useState<RecordingState>(
    options.mockMode ? "stopped" : "idle"
  );
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [voiceNote, setVoiceNote] = useState<VoiceNoteMetadata | null>(() => {
    if (options.mockMode) {
      return VoiceRecordingService.getMockVoiceNote();
    }
    return null;
  });
  const [playbackProgress, setPlaybackProgress] =
    useState<PlaybackProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [limitReachedMessage, setLimitReachedMessage] = useState<string | null>(
    null
  );
  const [autoStopTriggered, setAutoStopTriggered] = useState<boolean>(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const playbackTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedElapsedRef = useRef<number>(0);
  const playbackOffsetRef = useRef<number>(0);

  /**
   * Calcule la progression de l'enregistrement avec indication de temps restant.
   */
  const recordingProgress: RecordingProgress = {
    elapsedMs,
    remainingMs: Math.max(0, maxDurationMs - elapsedMs),
    progressPercent: Math.min(100, (elapsedMs / maxDurationMs) * 100),
    isOverLimit: elapsedMs >= maxDurationMs,
  };

  /**
   * Nettoie les timers.
   */
  const clearTimers = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const clearPlaybackTimer = useCallback(() => {
    if (playbackTimerRef.current) {
      clearInterval(playbackTimerRef.current);
      playbackTimerRef.current = null;
    }
  }, []);

  /**
   * Nettoyage à la destruction du composant.
   */
  useEffect(() => {
    return () => {
      clearTimers();
      clearPlaybackTimer();
    };
  }, [clearTimers, clearPlaybackTimer]);

  /**
   * Démarre un timer qui met à jour l'affichage du compteur.
   */
  const startTimer = useCallback(() => {
    clearTimers();
    startTimeRef.current = Date.now() - pausedElapsedRef.current;

    timerRef.current = setInterval(() => {
      const now = Date.now();
      const rawElapsed = now - startTimeRef.current;
      const clampedElapsed = autoStop
        ? Math.min(rawElapsed, maxDurationMs)
        : rawElapsed;
      setElapsedMs(clampedElapsed);

      // Auto-stop à la limite maximale
      if (autoStop && rawElapsed >= maxDurationMs) {
        setAutoStopTriggered(true);
      }
    }, 100);
  }, [clearTimers, maxDurationMs, autoStop]);

  /**
   * Arrête l'enregistrement et finalise le fichier audio.
   */
  const stopRecording = useCallback(
    async (reachedLimit: boolean = false) => {
      clearTimers();

      const finalElapsed =
        reachedLimit
          ? maxDurationMs
          : elapsedMs > 0
          ? elapsedMs
          : pausedElapsedRef.current;
      const note = await VoiceRecordingService.stopRecording(finalElapsed);

      if (note) {
        setVoiceNote(note);
      }

      if (reachedLimit) {
        setElapsedMs(maxDurationMs);
        setLimitReachedMessage(
          `Durée maximale atteinte (${VoiceRecordingService.formatTime(
            maxDurationMs
          )}) : enregistrement arrêté et sauvegardé automatiquement.`
        );
      }

      setState("stopped");
    },
    [elapsedMs, maxDurationMs, clearTimers]
  );

  /**
   * Arrête automatiquement l'enregistrement quand la limite est atteinte.
   */
  useEffect(() => {
    if (autoStopTriggered && state === "recording") {
      setAutoStopTriggered(false);
      void stopRecording(true);
    }
  }, [autoStopTriggered, state, stopRecording]);

  /**
   * Commence l'enregistrement audio.
   */
  const startRecording = useCallback(async () => {
    try {
      setError(null);
      setLimitReachedMessage(null);
      setVoiceNote(null);
      setElapsedMs(0);
      pausedElapsedRef.current = 0;
      playbackOffsetRef.current = 0;
      setPlaybackProgress(null);
      clearPlaybackTimer();

      const started = await VoiceRecordingService.startRecording();
      if (!started) {
        setError(
          "Impossible d'accéder au microphone. Vérifiez les autorisations (Module 1)."
        );
        return;
      }

      setState("recording");
      startTimer();
    } catch (err: any) {
      setError(err?.message || "Erreur au démarrage de l'enregistrement");
    }
  }, [startTimer, clearPlaybackTimer]);

  /**
   * Met en pause l'enregistrement.
   */
  const pauseRecording = useCallback(() => {
    VoiceRecordingService.pauseRecording();
    pausedElapsedRef.current = elapsedMs;
    clearTimers();
    setState("paused");
  }, [elapsedMs, clearTimers]);

  /**
   * Reprend l'enregistrement après une pause.
   */
  const resumeRecording = useCallback(() => {
    VoiceRecordingService.resumeRecording();
    setState("recording");
    startTimer();
  }, [startTimer]);

  /**
   * Lance ou reprend la lecture de réécoute avec barre de progression.
   */
  const startPlayback = useCallback(() => {
    if (!voiceNote) {
      setError("Aucun enregistrement à réécouter");
      return;
    }

    clearPlaybackTimer();
    setState("playing");

    const totalMs = Math.max(voiceNote.durationMs, 100);
    const resumeOffset =
      playbackOffsetRef.current >= totalMs ? 0 : playbackOffsetRef.current;
    const startedAt = Date.now() - resumeOffset;

    setPlaybackProgress({
      currentMs: resumeOffset,
      totalMs,
      progressPercent: Math.round((resumeOffset / totalMs) * 100),
    });

    playbackTimerRef.current = setInterval(() => {
      const current = Date.now() - startedAt;
      if (current >= totalMs) {
        clearPlaybackTimer();
        playbackOffsetRef.current = 0;
        setPlaybackProgress({
          currentMs: totalMs,
          totalMs,
          progressPercent: 100,
        });
        setState("stopped");
        return;
      }

      playbackOffsetRef.current = current;
      setPlaybackProgress({
        currentMs: current,
        totalMs,
        progressPercent: Math.round((current / totalMs) * 100),
      });
    }, 100);
  }, [voiceNote, clearPlaybackTimer]);

  /**
   * Met en pause la lecture tout en mémorisant la position.
   */
  const pausePlayback = useCallback(() => {
    clearPlaybackTimer();
    if (playbackProgress) {
      playbackOffsetRef.current = playbackProgress.currentMs;
    }
    setState("play_paused");
  }, [clearPlaybackTimer, playbackProgress]);

  /**
   * Arrête la lecture et remet le curseur à zéro.
   */
  const stopPlayback = useCallback(() => {
    clearPlaybackTimer();
    playbackOffsetRef.current = 0;
    setPlaybackProgress(null);
    setState("stopped");
  }, [clearPlaybackTimer]);

  /**
   * Charge la note vocale de démonstration.
   */
  const loadMockNote = useCallback(() => {
    clearTimers();
    clearPlaybackTimer();
    const mock = VoiceRecordingService.getMockVoiceNote();
    setVoiceNote(mock);
    setElapsedMs(mock.durationMs);
    pausedElapsedRef.current = 0;
    playbackOffsetRef.current = 0;
    setState("stopped");
    setPlaybackProgress(null);
    setLimitReachedMessage(null);
    setError(null);
  }, [clearTimers, clearPlaybackTimer]);

  /**
   * Réinitialise complètement le module.
   */
  const reset = useCallback(() => {
    clearTimers();
    clearPlaybackTimer();
    setState("idle");
    setElapsedMs(0);
    pausedElapsedRef.current = 0;
    playbackOffsetRef.current = 0;
    setVoiceNote(null);
    setPlaybackProgress(null);
    setError(null);
    setLimitReachedMessage(null);
    setAutoStopTriggered(false);
  }, [clearTimers, clearPlaybackTimer]);

  /**
   * Envoie le fichier audio dans la file d'attente d'envoi différé hors-ligne (Module 4).
   */
  const sendToOfflineQueue = useCallback(
    async (chantierId?: string) => {
      if (!voiceNote) {
        setError("Aucun enregistrement à envoyer");
        return { success: false };
      }

      try {
        const { offlineQueueService } = await import("@/shared/offline-sync");
        const res = await offlineQueueService.enqueueItem({
          type: "audio",
          fileName: voiceNote.fileName,
          fileUri: voiceNote.uri,
          fileSize: voiceNote.fileSizeBytes,
          mimeType: voiceNote.mimeType,
          endpoint: chantierId
            ? `/api/v1/chantiers/${chantierId}/notes-vocales`
            : `/api/v1/fichiers`,
          fieldName: "audio",
          payload: {
            durationMs: voiceNote.durationMs,
            chantierId: chantierId || "CH-2026-0042",
          },
        });

        return { success: res.success, queueItemId: res.item?.id };
      } catch {
        return { success: false };
      }
    },
    [voiceNote]
  );

  return {
    state,
    elapsedMs,
    voiceNote,
    recordingProgress,
    playbackProgress,
    error,
    limitReachedMessage,
    maxDurationMs,
    // Recording controls
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording: () => stopRecording(false),
    // Playback controls
    startPlayback,
    pausePlayback,
    stopPlayback,
    // Utilities
    loadMockNote,
    reset,
    sendToOfflineQueue,
    formatTime: VoiceRecordingService.formatTime,
    formatFileSize: VoiceRecordingService.formatFileSize,
  };
}
