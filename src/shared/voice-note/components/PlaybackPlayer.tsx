import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import type {
  PlaybackProgress,
  RecordingState,
  VoiceNoteMetadata,
} from "../models/voice-note.types";
import { VoiceRecordingService } from "../services/voiceRecordingService";

interface PlaybackPlayerProps {
  voiceNote: VoiceNoteMetadata;
  state: RecordingState;
  playbackProgress: PlaybackProgress | null;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
}

export function PlaybackPlayer({
  voiceNote,
  state,
  playbackProgress,
  onPlay,
  onPause,
  onStop,
}: PlaybackPlayerProps) {
  const isPlaying = state === "playing";
  const isPlayPaused = state === "play_paused";

  const currentStr = playbackProgress
    ? VoiceRecordingService.formatTime(playbackProgress.currentMs)
    : "00:00";
  const totalStr = VoiceRecordingService.formatTime(voiceNote.durationMs);
  const progressPercent = playbackProgress
    ? playbackProgress.progressPercent
    : 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.iconCircle}>
            <Text style={styles.iconText}>🎙️</Text>
          </View>
          <View>
            <Text style={styles.title}>Note vocale enregistrée</Text>
            <Text style={styles.subtitle}>
              {totalStr} • {VoiceRecordingService.formatFileSize(voiceNote.fileSizeBytes)} •{" "}
              {voiceNote.source === "mock" ? "Démonstration" : "Enregistrée"}
            </Text>
          </View>
        </View>
      </View>

      {/* Barre de progression de lecture */}
      <View style={styles.progressSection}>
        <View style={styles.progressBarBackground}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${progressPercent}%` },
            ]}
          />
          {/* Curseur de position */}
          <View
            style={[
              styles.progressThumb,
              {
                left: `${Math.min(97, progressPercent)}%`,
              },
            ]}
          />
        </View>

        <View style={styles.timeLabels}>
          <Text style={styles.timeText}>{currentStr}</Text>
          <Text style={styles.timeText}>{totalStr}</Text>
        </View>
      </View>

      {/* Contrôles de lecture */}
      <View style={styles.controlsRow}>
        {/* Bouton Stop */}
        <TouchableOpacity
          style={styles.controlButton}
          onPress={onStop}
          activeOpacity={0.8}
          disabled={!isPlaying && !isPlayPaused}
        >
          <View
            style={[
              styles.stopSquare,
              (!isPlaying && !isPlayPaused) && styles.controlDisabled,
            ]}
          />
          <Text style={styles.controlText}>Stop</Text>
        </TouchableOpacity>

        {/* Bouton Play / Pause */}
        {isPlaying ? (
          <TouchableOpacity
            style={styles.mainControlButton}
            onPress={onPause}
            activeOpacity={0.8}
          >
            <View style={styles.mainPauseIcon}>
              <View style={styles.mainPauseBar} />
              <View style={styles.mainPauseBar} />
            </View>
            <Text style={styles.controlText}>Pause</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.mainControlButton}
            onPress={onPlay}
            activeOpacity={0.8}
          >
            <View style={styles.mainPlayIcon}>
              <Text style={styles.mainPlayText}>▶</Text>
            </View>
            <Text style={styles.controlText}>
              {isPlayPaused ? "Reprendre" : "Réécouter"}
            </Text>
          </TouchableOpacity>
        )}

        {/* Indicateur format audio */}
        <View style={styles.formatBadge}>
          <Text style={styles.formatBadgeText}>
            {voiceNote.mimeType.split("/")[1].toUpperCase()}
          </Text>
          <Text style={styles.controlText}>Format</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginVertical: spacing.sm,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
  },
  iconText: {
    fontSize: 20,
  },
  title: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
  },
  subtitle: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 2,
  },
  progressSection: {
    marginBottom: spacing.md,
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: colors.surface,
    borderRadius: 4,
    overflow: "visible",
    position: "relative",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  progressThumb: {
    position: "absolute",
    top: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.primary,
    borderWidth: 3,
    borderColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  timeLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing.xs,
  },
  timeText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.muted,
    fontFamily: "monospace",
  },
  controlsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  controlButton: {
    alignItems: "center",
    gap: 4,
  },
  stopSquare: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: "#475569",
  },
  controlDisabled: {
    opacity: 0.3,
  },
  mainControlButton: {
    alignItems: "center",
    gap: 4,
  },
  mainPlayIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  mainPlayText: {
    color: "#FFFFFF",
    fontSize: 20,
    marginLeft: 3,
  },
  mainPauseIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#D97706",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
  },
  mainPauseBar: {
    width: 5,
    height: 20,
    backgroundColor: "#FFFFFF",
    borderRadius: 2,
  },
  formatBadge: {
    alignItems: "center",
    gap: 4,
  },
  formatBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.primary,
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 6,
    overflow: "hidden",
  },
  controlText: {
    fontSize: 10,
    color: colors.muted,
    fontWeight: "600",
  },
});
