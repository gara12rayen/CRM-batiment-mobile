import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { mmss, positionLecture } from "./vocal";

/**
 * Plays an audio file already on the phone: play / pause, stop (back to the start) and a
 * progress bar (a tap on it moves the playback).
 */
export function LecteurAudio({ uri, libelle }: { uri: string; libelle: string }) {
  const player = useAudioPlayer(uri);
  const status = useAudioPlayerStatus(player);
  const [largeur, setLargeur] = useState(0);
  const duree = status.duration > 0 ? status.duration : 0;
  const fini = status.didJustFinish || (duree > 0 && status.currentTime >= duree - 0.2);
  const part = duree > 0 ? Math.min(1, status.currentTime / duree) : 0;

  const basculer = () => {
    if (status.playing) {
      player.pause();
      return;
    }
    if (fini) void player.seekTo(0);
    player.play();
  };

  const arreter = () => {
    player.pause();
    void player.seekTo(0);
  };

  return (
    <View style={styles.bloc}>
      <Text style={styles.libelle}>{libelle}</Text>
      <View style={styles.ligne}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={status.playing ? "Pause" : "Écouter"}
          onPress={basculer}
          style={({ pressed }) => [styles.bouton, pressed && styles.appuye]}
        >
          <Text style={styles.icone}>{status.playing ? "❚❚" : "▶"}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Arrêter"
          disabled={!status.playing && status.currentTime === 0}
          onPress={arreter}
          style={({ pressed }) => [styles.bouton, styles.boutonStop, pressed && styles.appuye]}
        >
          <Text style={styles.iconeStop}>■</Text>
        </Pressable>
        <View style={styles.flex}>
          <Pressable
            accessibilityRole="adjustable"
            accessibilityLabel="Position de lecture"
            accessibilityValue={{
              min: 0,
              max: Math.round(duree),
              now: Math.round(status.currentTime),
            }}
            onLayout={(e) => setLargeur(e.nativeEvent.layout.width)}
            onPress={(e) =>
              void player.seekTo(positionLecture(e.nativeEvent.locationX, largeur, duree))
            }
            hitSlop={{ top: 10, bottom: 10 }}
            style={styles.piste}
          >
            <View style={[styles.rempli, { width: `${part * 100}%` }]} />
          </Pressable>
          <Text style={styles.temps}>
            {mmss(status.currentTime)} / {duree > 0 ? mmss(duree) : "—"}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: spacing.xs, paddingVertical: spacing.xs },
  ligne: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  bouton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.brand[700],
    alignItems: "center",
    justifyContent: "center",
  },
  boutonStop: {
    backgroundColor: colors.surface.DEFAULT,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
  },
  appuye: { opacity: 0.7 },
  icone: { color: colors.white, fontWeight: "700" },
  iconeStop: { color: colors.text.DEFAULT, fontWeight: "700" },
  flex: { flex: 1, gap: 4 },
  libelle: { color: colors.text.DEFAULT, fontWeight: "600" },
  piste: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.border.DEFAULT,
    overflow: "hidden",
  },
  rempli: { height: "100%", backgroundColor: colors.brand[700] },
  temps: { color: colors.text.muted, fontSize: 12 },
});
