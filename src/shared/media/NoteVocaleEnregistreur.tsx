import { StyleSheet, View } from "react-native";
import { taille } from "@/core/theme/taille";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { colors, hauteur, ombre, radius, spacing } from "@/core/theme";
import { AutorisationRefusee } from "@/shared/permissions/AutorisationRefusee";
import { LecteurAudio } from "./LecteurAudio";
import { useEnregistreurVocal, type EnregistrementTermine } from "./useEnregistreurVocal";
import { mmss } from "./vocal";
import { IconeBouton } from "@/shared/ui/IconeBouton";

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
          style={styles.centreLien}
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
          <IconeBouton libelle="Enregistrer une note vocale" texteStyle={styles.boutonTexte} />
          <Text style={styles.boutonTexte}>Enregistrer une note vocale</Text>
        </Pressable>
        <Text style={styles.info}>Durée maximale : {mmss(rec.dureeMax)}</Text>
        {rec.erreur ? <Text style={styles.erreur}>{rec.erreur}</Text> : null}
      </View>
    );
  }

  return (
    <View style={[styles.bloc, styles.enCours]} accessibilityLiveRegion="polite">
      <View style={[styles.etat, rec.enPause && styles.etatPause]}>
        <Text style={[styles.etatTexte, rec.enPause && styles.etatTextePause]}>
          {rec.enPause ? "En pause" : "Enregistrement en cours"}
        </Text>
      </View>
      <Text style={styles.temps}>{mmss(rec.secondes)}</Text>
      <Text style={[styles.reste, rec.bientot && styles.resteAlerte]}>
        Il reste {mmss(rec.restantes)} sur {mmss(rec.dureeMax)}
      </Text>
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
          <Text style={styles.outlineTexte}>{rec.enPause ? "Reprendre" : "Pause"}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => void rec.arreter()}
          style={[styles.bouton, styles.rouge, styles.flex]}
        >
          <Text style={styles.boutonTexte}>Arrêter</Text>
        </Pressable>
      </View>
      <Text style={[styles.info, styles.centre]}>
        À {mmss(rec.dureeMax)}, l'enregistrement s'arrête seul et il est gardé.
      </Text>
      {rec.erreur ? <Text style={styles.erreur}>{rec.erreur}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: spacing.sm },
  enCours: {
    alignItems: "stretch",
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: radius.lg,
    paddingVertical: 24,
    paddingHorizontal: spacing.md,
    ...ombre,
  },
  rangee: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginTop: spacing.xs,
  },
  flex: { flex: 1 },
  bouton: {
    flexDirection: "row",
    gap: 8,
    minHeight: hauteur.bouton,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.sm,
  },
  rouge: { backgroundColor: colors.status.error },
  boutonTexte: { color: colors.white, fontWeight: "700", fontSize: taille.corps },
  outline: { backgroundColor: colors.surface.muted },
  outlineTexte: { color: colors.text.DEFAULT, fontWeight: "700", fontSize: taille.corps },
  etat: {
    alignSelf: "center",
    borderRadius: radius.full,
    paddingVertical: 4,
    paddingHorizontal: 12,
    backgroundColor: colors.status.errorSoft,
  },
  etatPause: { backgroundColor: colors.surface.muted },
  etatTexte: { fontSize: taille.petit, fontWeight: "700", color: colors.status.errorText },
  etatTextePause: { color: colors.text.DEFAULT },
  temps: {
    textAlign: "center",
    color: colors.text.DEFAULT,
    fontSize: taille.chiffre,
    fontWeight: "800",
    letterSpacing: -2,
    lineHeight: 70,
  },
  reste: { textAlign: "center", color: colors.text.muted, fontWeight: "600", fontSize: taille.petit },
  resteAlerte: { color: colors.status.errorText },
  piste: { height: 8, borderRadius: 4, backgroundColor: colors.surface.muted, overflow: "hidden" },
  rempli: { height: "100%", backgroundColor: colors.status.error },
  rempliAlerte: { backgroundColor: colors.status.errorText },
  info: { color: colors.text.muted, fontSize: taille.petit },
  centre: { textAlign: "center", fontSize: taille.petit },
  supprimer: { color: colors.status.errorText, fontWeight: "700", fontSize: taille.petit },
  attenue: { opacity: 0.5 },
  centreLien: { alignSelf: "center", paddingVertical: 6 },
  erreur: { color: colors.status.errorText, fontSize: taille.petit },
});
