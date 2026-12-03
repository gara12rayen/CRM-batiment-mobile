import { useRouter } from "expo-router";
import { taille } from "@/core/theme/taille";
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { libelleMois } from "@/features/heures/models/Pointage";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { NavigationPeriode } from "@/shared/components/NavigationPeriode";
import { RetourMessage } from "@/shared/components/RetourMessage";
import { PhotoApi } from "@/shared/media/FichierApi";
import { confirmer } from "@/shared/utils/dialogues";
import { texteDuJour } from "@/shared/utils/dates";
import { MOMENTS, PHOTO_STATUT } from "../models/PhotosRapports";
import { useMesPhotosViewModel } from "../viewmodels/useMesPhotosViewModel";

const moment = (m: string) => MOMENTS.find((x) => x.value === m)?.label ?? m;

/** « Photos » of the sous-traitant: send before / after photos of a task, follow their validation. */
export function MesPhotosView() {
  const router = useRouter();
  const vm = useMesPhotosViewModel();
  const t = vm.totaux;

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.contenu}
      refreshControl={<RefreshControl refreshing={vm.rafraichissement} onRefresh={vm.actualiser} />}
    >
      <View style={styles.carte}>
        <Text style={styles.section}>Envoyer des photos</Text>
        <Text style={styles.muted}>
          Choisissez le chantier, puis la tâche et « avant » ou « après ».
        </Text>
        {vm.chantiers === null ? <ActivityIndicator color={colors.rubrique.chantier.fort} /> : null}
        {vm.erreurChantiers ? <ErrorMessage message={vm.erreurChantiers} /> : null}
        {vm.chantiers?.length === 0 && !vm.erreurChantiers ? (
          <Text style={styles.muted}>Aucun chantier ouvert à votre compte.</Text>
        ) : null}
        <View style={styles.puces}>
          {vm.chantiers?.map((c) => (
            <Pressable
              key={c.id}
              accessibilityRole="button"
              onPress={() =>
                router.push({
                  pathname: "/chantiers/nouvelles-photos-portail",
                  params: { chantierId: String(c.id) },
                })
              }
              style={styles.puce}
            >
              <Text style={styles.puceTexte}>{c.reference}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <RetourMessage retour={vm.retour} />

      <NavigationPeriode
        libelle={libelleMois(vm.mois)}
        onPrecedent={vm.moisPrecedent}
        onSuivant={vm.moisSuivant}
        suivantDesactive={vm.estMoisCourant}
      />

      {t ? (
        <Text style={styles.muted}>
          {t.enAttente} à valider · {t.validees} validée(s) · {t.masquees} non retenue(s)
        </Text>
      ) : null}
      {vm.erreur ? <ErrorMessage message={vm.erreur} /> : null}
      {vm.chargement ? <ActivityIndicator color={colors.rubrique.chantier.fort} /> : null}
      {!vm.chargement && !vm.erreur && !vm.jours.length ? (
        <Text style={styles.vide}>Aucune photo ce mois-ci.</Text>
      ) : null}

      {vm.jours.map((j) => (
        <View key={j.jour} style={styles.carte}>
          <Text style={styles.section}>{texteDuJour(j.jour)}</Text>
          {j.photos.map((p) => {
            const s = PHOTO_STATUT[p.statut];
            return (
              <View key={p.id} style={styles.photo}>
                <PhotoApi
                  fichier={{ id: p.fichierId, nom: `photo-${p.fichierId}.jpg` }}
                  taille={72}
                />
                <View style={styles.infos}>
                  <Text style={styles.valeur}>
                    {p.tache.libelle} · {moment(p.moment)}
                  </Text>
                  <Text style={[styles.badge, { color: s.couleur, backgroundColor: s.fond }]}>
                    {s.label}
                  </Text>
                  {p.motifMasquage ? <Text style={styles.erreur}>{p.motifMasquage}</Text> : null}
                  {p.commentaire ? <Text style={styles.muted}>{p.commentaire}</Text> : null}
                  {p.statut !== "VALIDEE" ? (
                    <Pressable
                      accessibilityRole="button"
                      disabled={vm.enCours !== null}
                      onPress={() =>
                        confirmer({
                          titre: "Supprimer cette photo ?",
                          message: `${p.tache.libelle} (${moment(p.moment)}).`,
                          libelle: "Supprimer",
                          danger: true,
                          onConfirmer: () => void vm.supprimer(p.id),
                        })
                      }
                    >
                      <Text style={styles.supprimer}>Supprimer</Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>
            );
          })}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background.DEFAULT },
  contenu: { padding: spacing.md, gap: spacing.sm, paddingBottom: spacing["3xl"] },
  carte: {
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    padding: spacing.md,
    gap: spacing.sm,
  },
  section: { fontWeight: "700", color: colors.text.DEFAULT },
  puces: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  puce: {
    borderWidth: 1,
    borderColor: colors.rubrique.chantier.fort,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
  },
  puceTexte: { color: colors.rubrique.chantier.fort, fontWeight: "700" },
  vide: { color: colors.text.muted, textAlign: "center", paddingVertical: spacing.lg },
  photo: { flexDirection: "row", gap: spacing.md },
  infos: { flex: 1, gap: 4, alignItems: "flex-start" },
  valeur: { color: colors.text.DEFAULT, fontWeight: "600" },
  muted: { color: colors.text.muted, fontSize: taille.petit },
  erreur: { color: colors.status.error, fontSize: taille.petit },
  supprimer: { color: colors.status.error, fontWeight: "600" },
  badge: {
    fontSize: taille.legende,
    fontWeight: "700",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: "hidden",
  },
});
