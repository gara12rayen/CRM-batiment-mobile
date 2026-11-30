import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import type { RecordingProgress, RecordingState } from "../models/voice-note.types";
import { VoiceRecordingService } from "../services/voiceRecordingService";

interface RecorderControlsProps {
  state: RecordingState;
  recordingProgress: RecordingProgress;
  maxDurationMs: number;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
}

export function RecorderControls({
  state,
  recordingProgress,
  maxDurationMs,
  onStart,
  onPause,
  onResume,
  onStop,
}: RecorderControlsProps) {
  const isRecording = state === "recording";
  const isPaused = state === "paused";
  const isActive = isRecording || isPaused;

  const { elapsedMs, remainingMs, progressPercent } = recordingProgress;
  const elapsedStr = VoiceRecordingService.formatTime(elapsedMs);
  const remainingStr = VoiceRecordingService.formatTime(remainingMs);
  const maxStr = VoiceRecordingService.formatTime(maxDurationMs);

  // Coloration progressive : vert -> jaune -> rouge
  const progressColor =
    progressPercent < 60
      ? "#059669"
      : progressPercent < 85
      ? "#D97706"
      : "#DC2626";

  return (
    <View style={styles.container}>
      {/* Compteur principal */}
      <View style={styles.timerSection}>
        <View style={styles.timerCircle}>
          {/* Indicateur pulsant si actif */}
          {isRecording && <View style={styles.pulseRing} />}

          <Text
            style={[
              styles.timerText,
              isRecording && styles.timerTextActive,
            ]}
          >
            {elapsedStr}
          </Text>

          <Text style={styles.timerSubtext}>
            {isActive
              ? `Reste : ${remainingStr}`
              : `Limite : ${maxStr}`}
          </Text>
        </View>
      </View>

      {/* Barre de progression de durée */}
      {isActive && (
        <View style={styles.progressSection}>
          <View style={styles.progressBarBackground}>
            <View
              style={[
                styles.progressBarFill,
                {
                  width: `${Math.min(100, progressPercent)}%`,
                  backgroundColor: progressColor,
                },
              ]}
            />
          </View>
          <View style={styles.progressLabels}>
            <Text style={styles.progressLabelText}>0:00</Text>
            <Text
              style={[
                styles.progressLabelText,
                { color: progressColor, fontWeight: "700" },
              ]}
            >
              {Math.round(progressPercent)}%
            </Text>
            <Text style={styles.progressLabelText}>{maxStr}</Text>
          </View>

          {/* Alerte si proche de la limite */}
          {progressPercent >= 85 && (
            <View style={styles.warningBanner}>
              <Text style={styles.warningText}>
                ⚠️ Arrêt automatique dans {remainingStr}
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Indicateur d'état */}
      <View style={styles.stateBadgeRow}>
        <View
          style={[
            styles.stateBadge,
            isRecording
              ? styles.stateBadgeRecording
              : isPaused
              ? styles.stateBadgePaused
              : styles.stateBadgeIdle,
          ]}
        >
          <View
            style={[
              styles.stateDot,
              isRecording
                ? styles.stateDotRecording
                : isPaused
                ? styles.stateDotPaused
                : styles.stateDotIdle,
            ]}
          />
          <Text
            style={[
              styles.stateBadgeText,
              isRecording
                ? styles.stateBadgeTextRecording
                : isPaused
                ? styles.stateBadgeTextPaused
                : styles.stateBadgeTextIdle,
            ]}
          >
            {isRecording
              ? "Enregistrement en cours..."
              : isPaused
              ? "En pause"
              : state === "stopped"
              ? "Enregistrement terminé"
              : "Prêt à enregistrer"}
          </Text>
        </View>
      </View>

      {/* Boutons de contrôle de l'enregistrement */}
      <View style={styles.controlsRow}>
        {!isActive && state !== "stopped" && (
          <TouchableOpacity
            style={styles.recordButton}
            onPress={onStart}
            activeOpacity={0.8}
          >
            <View style={styles.recordButtonInner} />
            <Text style={styles.controlLabel}>Enregistrer</Text>
          </TouchableOpacity>
        )}

        {isRecording && (
          <>
            <TouchableOpacity
              style={styles.pauseButton}
              onPress={onPause}
              activeOpacity={0.8}
            >
              <View style={styles.pauseIcon}>
                <View style={styles.pauseBar} />
                <View style={styles.pauseBar} />
              </View>
              <Text style={styles.controlLabel}>Pause</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.stopButton}
              onPress={onStop}
              activeOpacity={0.8}
            >
              <View style={styles.stopIcon}>
                <View style={styles.stopSquareInner} />
              </View>
              <Text style={styles.controlLabel}>Arrêter</Text>
            </TouchableOpacity>
          </>
        )}

        {isPaused && (
          <>
            <TouchableOpacity
              style={styles.resumeButton}
              onPress={onResume}
              activeOpacity={0.8}
            >
              <View style={styles.playTriangle}>
                <Text style={styles.resumeIconText}>▶</Text>
              </View>
              <Text style={styles.controlLabel}>Reprendre</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.stopButton}
              onPress={onStop}
              activeOpacity={0.8}
            >
              <View style={styles.stopIcon}>
                <View style={styles.stopSquareInner} />
              </View>
              <Text style={styles.controlLabel}>Arrêter</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#0B0F19",
    borderRadius: 16,
    padding: spacing.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#1E293B",
  },
  timerSection: {
    marginBottom: spacing.md,
  },
  timerCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 4,
    borderColor: "#334155",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  pulseRing: {
    position: "absolute",
    width: 190,
    height: 190,
    borderRadius: 95,
    borderWidth: 2,
    borderColor: "rgba(220, 38, 38, 0.4)",
  },
  timerText: {
    fontSize: 44,
    fontWeight: "300",
    color: "#E2E8F0",
    fontFamily: "monospace",
    letterSpacing: 2,
  },
  timerTextActive: {
    color: "#F87171",
  },
  timerSubtext: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 4,
  },
  progressSection: {
    width: "100%",
    marginBottom: spacing.md,
  },
  progressBarBackground: {
    height: 6,
    backgroundColor: "#1E293B",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 3,
  },
  progressLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  progressLabelText: {
    fontSize: 10,
    color: "#64748B",
  },
  warningBanner: {
    backgroundColor: "rgba(220, 38, 38, 0.15)",
    paddingVertical: 4,
    paddingHorizontal: spacing.sm,
    borderRadius: 6,
    marginTop: spacing.xs,
    alignItems: "center",
  },
  warningText: {
    color: "#F87171",
    fontSize: 11,
    fontWeight: "700",
  },
  stateBadgeRow: {
    marginBottom: spacing.md,
  },
  stateBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: spacing.md,
    borderRadius: 14,
  },
  stateBadgeRecording: {
    backgroundColor: "rgba(220, 38, 38, 0.15)",
  },
  stateBadgePaused: {
    backgroundColor: "rgba(217, 119, 6, 0.15)",
  },
  stateBadgeIdle: {
    backgroundColor: "rgba(100, 116, 139, 0.15)",
  },
  stateDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  stateDotRecording: {
    backgroundColor: "#DC2626",
  },
  stateDotPaused: {
    backgroundColor: "#D97706",
  },
  stateDotIdle: {
    backgroundColor: "#64748B",
  },
  stateBadgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  stateBadgeTextRecording: {
    color: "#F87171",
  },
  stateBadgeTextPaused: {
    color: "#FBBF24",
  },
  stateBadgeTextIdle: {
    color: "#94A3B8",
  },
  controlsRow: {
    flexDirection: "row",
    gap: spacing.lg,
    alignItems: "center",
  },
  recordButton: {
    alignItems: "center",
    gap: 6,
  },
  recordButtonInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#DC2626",
    borderWidth: 4,
    borderColor: "#FFFFFF",
  },
  pauseButton: {
    alignItems: "center",
    gap: 6,
  },
  pauseIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#D97706",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  pauseBar: {
    width: 6,
    height: 22,
    backgroundColor: "#FFFFFF",
    borderRadius: 2,
  },
  stopButton: {
    alignItems: "center",
    gap: 6,
  },
  stopIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#475569",
    justifyContent: "center",
    alignItems: "center",
  },
  stopSquareInner: {
    width: 20,
    height: 20,
    backgroundColor: "#FFFFFF",
    borderRadius: 3,
  },
  resumeButton: {
    alignItems: "center",
    gap: 6,
  },
  playTriangle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#059669",
    justifyContent: "center",
    alignItems: "center",
  },
  resumeIconText: {
    color: "#FFFFFF",
    fontSize: 22,
    marginLeft: 3,
  },
  controlLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#94A3B8",
  },
});
