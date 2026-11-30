import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { AutorisationRefusee } from "@/shared/permissions/AutorisationRefusee";
import { LecteurAudio } from "./LecteurAudio";
import { useEnregistreurVocal, type EnregistrementTermine } from "./useEnregistreurVocal";
import { mmss } from "./vocal";

export type NoteVocale = EnregistrementTermine;

type Props = {
  note: NoteVocale | null;
  onChange: (n: NoteVocale | null) => void;
  /** Defaults to 5 minutes */
  dureeMax?: number;
  /** Shown before the first recording */
  aide?: string;
  disabled?: boolean;
};

/**
 * Voice note: record, pause / resume, time left (red during the last 30 s), automatic stop at
 * the limit, then listen again (play / pause / stop, progress bar) or delete and start over.
 * One note at a time; the same block everywhere (prospect, devis IA…).
 */
export function NoteVocaleEnregistreur({ note, onChange, dureeMax, aide, disabled }: Props) {
  const rec = useEnregistreurVocal({ dureeMax, onTermine: onChange });

  // « Réessayer » asks again: after a change in the settings, the access is granted at once
  if (rec.refus) {
    return (
      <AutorisationRefusee
        type="micro"
        compact
        peutRedemander
        onReessayer={() => void rec.demarrer()}
      />
    );
  }

  if (note && !rec.enCours) {
    return (
      <View style={styles.bloc}>
        <LecteurAudio
          uri={note.fichier.uri}
          libelle={`Note vocale (${mmss(note.dureeSecondes)})`}
        />
        {rec.message ? <Text style={styles.info}>{rec.message}</Text> : null}
        <Pressable
          accessibilityRole="button"
          disabled={disabled}
          onPress={() => onChange(null)}
          hitSlop={6}
        >
          <Text style={[styles.supprimer, disabled && styles.attenue]}>
            Supprimer et recommencer
          </Text>
        </Pressable>
      </View>
    );
  }

  if (!rec.enCours) {
    return (
      <View style={styles.bloc}>
        {aide ? <Text style={styles.info}>{aide}</Text> : null}
        <Pressable
          accessibilityRole="button"
          disabled={disabled}
          onPress={() => void rec.demarrer()}
          style={[styles.bouton, styles.rouge, disabled && styles.attenue]}
        >
          <Text style={styles.boutonTexte}>● Enregistrer une note vocale</Text>
        </Pressable>
        <Text style={styles.info}>Durée maximale : {mmss(rec.dureeMax)}</Text>
        {rec.erreur ? <Text style={styles.erreur}>{rec.erreur}</Text> : null}
      </View>
    );
  }

  return (
    <View style={styles.bloc} accessibilityLiveRegion="polite">
      <View style={styles.rangee}>
        <Text style={styles.temps}>
          {rec.enPause ? "En pause" : "● Enregistrement"} {mmss(rec.secondes)}
        </Text>
        <Text style={[styles.reste, rec.bientot && styles.resteAlerte]}>
          reste {mmss(rec.restantes)}
        </Text>
      </View>
      <View style={styles.piste}>
        <View
          style={[
            styles.rempli,
            rec.bientot && styles.rempliAlerte,
            { width: `${rec.part * 100}%` },
          ]}
        />
      </View>
      <View style={styles.rangee}>
        <Pressable
          accessibilityRole="button"
          onPress={rec.enPause ? rec.reprendre : rec.pause}
          style={[styles.bouton, styles.outline, styles.flex]}
        >
          <Text style={styles.outlineTexte}>{rec.enPause ? "▶ Reprendre" : "❚❚ Pause"}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => void rec.arreter()}
          style={[styles.bouton, styles.rouge, styles.flex]}
        >
          <Text style={styles.boutonTexte}>■ Arrêter</Text>
        </Pressable>
      </View>
      {rec.erreur ? <Text style={styles.erreur}>{rec.erreur}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: spacing.sm },
  rangee: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  flex: { flex: 1 },
  bouton: {
    minHeight: 48,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.sm,
  },
  rouge: { backgroundColor: colors.status.error },
  boutonTexte: { color: colors.white, fontWeight: "700" },
  outline: {
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    backgroundColor: colors.surface.DEFAULT,
  },
  outlineTexte: { color: colors.text.DEFAULT, fontWeight: "600" },
  temps: { color: colors.text.DEFAULT, fontWeight: "600" },
  reste: { color: colors.text.muted, fontWeight: "600" },
  resteAlerte: { color: colors.status.error },
  piste: { height: 6, borderRadius: 3, backgroundColor: colors.border.DEFAULT, overflow: "hidden" },
  rempli: { height: "100%", backgroundColor: colors.brand[700] },
  rempliAlerte: { backgroundColor: colors.status.error },
  info: { color: colors.text.muted, fontSize: 13 },
  supprimer: { color: colors.status.error, fontWeight: "600" },
  attenue: { opacity: 0.5 },
  erreur: { color: colors.status.error, fontSize: 13 },
});
