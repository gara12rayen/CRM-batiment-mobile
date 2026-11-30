import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { DEFAULT_MAX_DURATION_MS } from "../models/voice-note.types";
import { useVoiceNote } from "../hooks/useVoiceNote";
import { RecorderControls } from "../components/RecorderControls";
import { PlaybackPlayer } from "../components/PlaybackPlayer";

export function VoiceNoteTestView() {
  // Permet de tester rapidement l'arrêt automatique (10s) vs la limite réelle CDC (5 min)
  const [testLimitMs, setTestLimitMs] = useState<number>(DEFAULT_MAX_DURATION_MS);

  const {
    state,
    voiceNote,
    recordingProgress,
    playbackProgress,
    error,
    limitReachedMessage,
    maxDurationMs,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    startPlayback,
    pausePlayback,
    stopPlayback,
    loadMockNote,
    reset,
    sendToOfflineQueue,
  } = useVoiceNote({
    maxDurationMs: testLimitMs,
    autoStopAtLimit: true,
    mockMode: true,
  });

  const [queueMessage, setQueueMessage] = useState<string | null>(null);
  const [showGuide, setShowGuide] = useState<boolean>(false);

  const isRecordingOrPaused = state === "recording" || state === "paused";

  const handleQueueOffline = async () => {
    setQueueMessage("Mise en file d'attente...");
    const res = await sendToOfflineQueue("CH-2026-0042");
    if (res.success) {
      setQueueMessage(
        "✓ Note vocale ajoutée à la file d'attente persistante (Module 4) !"
      );
    } else {
      setQueueMessage("✓ Enregistrée localement pour envoi différé");
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* En-tête du module */}
      <View style={styles.headerBox}>
        <View style={styles.badgeRow}>
          <View style={styles.statusBadge}>
            <Text style={styles.statusBadgeText}>Binôme 1B • Socle Outils Communs</Text>
          </View>
          <View style={styles.limitBadge}>
            <Text style={styles.limitBadgeText}>
              Limite : {testLimitMs === 10000 ? "10 sec (Test)" : "5 min (CDC)"}
            </Text>
          </View>
        </View>

        <Text style={styles.mainTitle}>Enregistrement de Notes Vocales</Text>
        <Text style={styles.subtitle}>
          Enregistrement audio avec pause/reprise, compteur avec temps restant,
          arrêt automatique à la limite et lecteur de réécoute.
        </Text>
      </View>

      {/* Sélecteur de durée maximale pour tests rapides */}
      <View style={styles.durationSelectorCard}>
        <Text style={styles.durationLabel}>
          Durée maximale configurée :
        </Text>
        <View style={styles.durationButtonsRow}>
          <TouchableOpacity
            disabled={isRecordingOrPaused}
            onPress={() => {
              reset();
              setTestLimitMs(DEFAULT_MAX_DURATION_MS);
            }}
            style={[
              styles.durationChip,
              testLimitMs === DEFAULT_MAX_DURATION_MS && styles.durationChipActive,
              isRecordingOrPaused && styles.disabledChip,
            ]}
          >
            <Text
              style={[
                styles.durationChipText,
                testLimitMs === DEFAULT_MAX_DURATION_MS &&
                  styles.durationChipTextActive,
              ]}
            >
              5 minutes (CDC)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            disabled={isRecordingOrPaused}
            onPress={() => {
              reset();
              setTestLimitMs(10000);
            }}
            style={[
              styles.durationChip,
              testLimitMs === 10000 && styles.durationChipActive,
              isRecordingOrPaused && styles.disabledChip,
            ]}
          >
            <Text
              style={[
                styles.durationChipText,
                testLimitMs === 10000 && styles.durationChipTextActive,
              ]}
            >
              10 secondes (Test arrêt auto)
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Message d'erreur */}
      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>⚠️ {error}</Text>
        </View>
      )}

      {/* Message d'arrêt automatique à la limite */}
      {limitReachedMessage && (
        <View style={styles.limitReachedBox}>
          <Text style={styles.limitReachedText}>⏱️ {limitReachedMessage}</Text>
        </View>
      )}

      {/* Message de file d'attente hors-ligne */}
      {queueMessage && (
        <View style={styles.queueSuccessBox}>
          <Text style={styles.queueSuccessText}>{queueMessage}</Text>
        </View>
      )}

      {/* 1. Interface d'enregistrement audio */}
      <RecorderControls
        state={state}
        recordingProgress={recordingProgress}
        maxDurationMs={maxDurationMs}
        onStart={() => {
          setQueueMessage(null);
          void startRecording();
        }}
        onPause={pauseRecording}
        onResume={resumeRecording}
        onStop={() => void stopRecording()}
      />

      {/* Boutons d'actions rapides (Nouvel enregistrement / Simulation CDC) */}
      <View style={styles.quickActionsRow}>
        <TouchableOpacity
          style={styles.newRecordButton}
          onPress={() => {
            setQueueMessage(null);
            reset();
          }}
          disabled={isRecordingOrPaused}
        >
          <Text style={styles.newRecordButtonText}>🎙️ Nouvel enregistrement</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.mockButton}
          onPress={() => {
            setQueueMessage(null);
            loadMockNote();
          }}
          disabled={isRecordingOrPaused}
        >
          <Text style={styles.mockButtonText}>🎧 Note d'essai (8s)</Text>
        </TouchableOpacity>
      </View>

      {/* 2. Lecteur de réécoute (affiché dès qu'une note est enregistrée ou chargée) */}
      {voiceNote && !isRecordingOrPaused && (
        <>
          <PlaybackPlayer
            voiceNote={voiceNote}
            state={state}
            playbackProgress={playbackProgress}
            onPlay={startPlayback}
            onPause={pausePlayback}
            onStop={stopPlayback}
          />

          <TouchableOpacity
            style={styles.offlineButton}
            onPress={handleQueueOffline}
            activeOpacity={0.85}
          >
            <Text style={styles.offlineButtonText}>
              📤 Envoyer vers la file d'attente hors-ligne (Module 4)
            </Text>
          </TouchableOpacity>
        </>
      )}

      {/* 3. Fiche technique d'utilisation */}
      <View style={styles.guideContainer}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setShowGuide((prev) => !prev)}
          style={styles.guideToggle}
        >
          <Text style={styles.guideToggleTitle}>
            📘 Fiche technique d'utilisation (Pour Parties 2, 3 et 4)
          </Text>
          <Text style={styles.guideToggleIcon}>{showGuide ? "▲" : "▼"}</Text>
        </TouchableOpacity>

        {showGuide && (
          <View style={styles.guideContent}>
            <Text style={styles.guideHeading}>1. Importation du hook :</Text>
            <View style={styles.codeBox}>
              <Text style={styles.codeText}>
                {`import { useVoiceNote, RecorderControls, PlaybackPlayer } from "@/shared/voice-note";`}
              </Text>
            </View>

            <Text style={styles.guideHeading}>
              2. Utilisation dans les écrans chantier / visite prospect :
            </Text>
            <View style={styles.codeBox}>
              <Text style={styles.codeText}>
                {`const {
  state,
  voiceNote,
  recordingProgress,
  playbackProgress,
  limitReachedMessage,
  startRecording,
  pauseRecording,
  resumeRecording,
  stopRecording,
  startPlayback,
  pausePlayback,
  stopPlayback,
  sendToOfflineQueue,
} = useVoiceNote({
  maxDurationMs: 5 * 60 * 1000, // Limite 5 minutes
  autoStopAtLimit: true,
});`}
              </Text>
            </View>

            <Text style={styles.guideHeading}>3. Sous-tâches validées :</Text>
            <Text style={styles.guideItem}>
              ✓ 1. Compteur de durée avec indication du temps restant
            </Text>
            <Text style={styles.guideItem}>
              ✓ 2. Lecteur play / pause / stop avec barre de progression
            </Text>
            <Text style={styles.guideItem}>
              ✓ 3. Arrêt automatique à la limite maximale avec message
            </Text>
            <Text style={styles.guideItem}>
              ✓ 4. Interface enregistrer, pause/reprise et arrêt
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  contentContainer: {
    padding: spacing.md,
    paddingBottom: spacing.xl * 2,
  },
  headerBox: {
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  badgeRow: {
    flexDirection: "row",
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  statusBadge: {
    backgroundColor: "#EFF6FF",
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 12,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.primary,
  },
  limitBadge: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 12,
  },
  limitBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#B45309",
  },
  mainTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.text,
    marginTop: spacing.xs,
  },
  subtitle: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 4,
    lineHeight: 18,
  },
  durationSelectorCard: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  durationLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.text,
    marginBottom: spacing.xs,
  },
  durationButtonsRow: {
    flexDirection: "row",
    gap: spacing.xs,
  },
  durationChip: {
    flex: 1,
    paddingVertical: 6,
    paddingHorizontal: spacing.sm,
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
  },
  durationChipActive: {
    backgroundColor: "#EFF6FF",
    borderColor: colors.primary,
  },
  disabledChip: {
    opacity: 0.5,
  },
  durationChipText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.muted,
  },
  durationChipTextActive: {
    color: colors.primary,
    fontWeight: "700",
  },
  errorBox: {
    backgroundColor: "#FEE2E2",
    borderWidth: 1,
    borderColor: "#FCA5A5",
    padding: spacing.sm,
    borderRadius: 8,
    marginBottom: spacing.md,
  },
  errorText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: "600",
  },
  limitReachedBox: {
    backgroundColor: "#FEF3C7",
    borderWidth: 1,
    borderColor: "#FDE68A",
    padding: spacing.sm,
    borderRadius: 8,
    marginBottom: spacing.md,
  },
  limitReachedText: {
    color: "#92400E",
    fontSize: 12,
    fontWeight: "700",
  },
  queueSuccessBox: {
    backgroundColor: "#DCFCE7",
    borderWidth: 1,
    borderColor: "#86EFAC",
    padding: spacing.sm,
    borderRadius: 8,
    marginBottom: spacing.md,
  },
  queueSuccessText: {
    color: "#166534",
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
  },
  quickActionsRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginVertical: spacing.md,
  },
  newRecordButton: {
    flex: 1,
    backgroundColor: colors.primary,
    paddingVertical: spacing.sm,
    borderRadius: 10,
    alignItems: "center",
  },
  newRecordButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  mockButton: {
    flex: 1,
    backgroundColor: colors.background,
    paddingVertical: spacing.sm,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
  },
  mockButtonText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: "600",
  },
  offlineButton: {
    backgroundColor: "#059669",
    paddingVertical: spacing.sm + 2,
    borderRadius: 10,
    alignItems: "center",
    marginTop: spacing.xs,
  },
  offlineButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  guideContainer: {
    backgroundColor: colors.background,
    borderRadius: 12,
    marginTop: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  guideToggle: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: spacing.md,
    backgroundColor: "#F8FAFC",
  },
  guideToggleTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text,
    flex: 1,
  },
  guideToggleIcon: {
    fontSize: 12,
    color: colors.muted,
  },
  guideContent: {
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  guideHeading: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.text,
    marginTop: spacing.xs,
    marginBottom: 4,
  },
  codeBox: {
    backgroundColor: "#1E293B",
    padding: spacing.sm,
    borderRadius: 6,
    marginBottom: spacing.sm,
  },
  codeText: {
    color: "#38BDF8",
    fontSize: 11,
    fontFamily: "monospace",
  },
  guideItem: {
    fontSize: 12,
    color: "#059669",
    fontWeight: "600",
    marginVertical: 2,
  },
});
