import { useState } from "react";
import { taille } from "@/core/theme/taille";
import { StyleSheet, View } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { colors, hauteur, ombre, radius, spacing } from "@/core/theme";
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
      <View style={styles.entete}>
        <Text style={styles.temps}>{mmss(status.currentTime)}</Text>
        <Text style={styles.temps}>{duree > 0 ? mmss(duree) : "—"}</Text>
      </View>
      <View style={styles.ligne}>
        <Pressable
          accessibilityRole="button"
          onPress={basculer}
          style={({ pressed }) => [styles.bouton, pressed && styles.appuye]}
        >
          <Text style={styles.boutonTexte}>{status.playing ? "Pause" : "Écouter"}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={!status.playing && status.currentTime === 0}
          onPress={arreter}
          style={({ pressed }) => [styles.bouton, styles.boutonDebut, pressed && styles.appuye]}
        >
          <Text style={styles.boutonDebutTexte}>Revenir au début</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: {
    gap: 10,
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...ombre,
  },
  entete: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  ligne: { flexDirection: "row", gap: 10 },
  bouton: {
    flex: 1,
    minHeight: hauteur.bouton,
    borderRadius: radius.md,
    backgroundColor: colors.brand[700],
    alignItems: "center",
    justifyContent: "center",
  },
  boutonDebut: { backgroundColor: colors.brand[100] },
  appuye: { opacity: 0.75 },
  boutonTexte: { color: colors.white, fontWeight: "700", fontSize: taille.corps },
  boutonDebutTexte: { color: colors.brand[800], fontWeight: "700", fontSize: taille.corps },
  libelle: { color: colors.text.DEFAULT, fontWeight: "700", fontSize: taille.corps },
  piste: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surface.muted,
    overflow: "hidden",
  },
  rempli: { height: "100%", backgroundColor: colors.brand[700] },
  temps: { color: colors.text.muted, fontSize: taille.petit },
});
