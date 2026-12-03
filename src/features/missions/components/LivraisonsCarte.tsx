import { useRouter } from "expo-router";
import { taille } from "@/core/theme/taille";
import { StyleSheet, View } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import {
  COMMANDE_STATUTS,
  RECEPTIONNABLES,
  type CommandeStatut,
} from "@/features/livraisons/models/Livraison";
import { formatDate } from "@/shared/utils/format";
import type { LivraisonMission } from "../models/Mission";
import { IconeBouton } from "@/shared/ui/IconeBouton";

/**
 * Deliveries of the job site: supplier, planned date, status. An expected one opens the
 * delivery check (photo of the delivery note, counted quantities, missing / damaged items).
 */
export function LivraisonsCarte({
  livraisons,
  alerte,
}: {
  livraisons: LivraisonMission[];
  alerte: boolean;
}) {
  const router = useRouter();

  return (
    <View style={styles.carte}>
      <Text style={styles.section}>Livraisons du matériel ({livraisons.length})</Text>
      {alerte ? (
        <Text style={styles.alerte}>Une livraison est attendue après la date de pose prévue.</Text>
      ) : null}
      {!livraisons.length ? (
        <Text style={styles.muted}>Aucune commande pour ce chantier.</Text>
      ) : null}
      {livraisons.map((l) => {
        const statut = l.statutLivraison as CommandeStatut;
        const s = COMMANDE_STATUTS[statut];
        const attendue = RECEPTIONNABLES.includes(statut);
        return (
          <View key={l.id} style={styles.livraison}>
            <View style={styles.ligne}>
              <Text style={styles.titre}>{l.fournisseur.nom}</Text>
              {s ? (
                <Text style={[styles.badge, { color: s.couleur, backgroundColor: s.fond }]}>
                  {s.label}
                </Text>
              ) : null}
            </View>
            <Text style={styles.muted}>
              {l.reference} · {l.lignes.length} article(s) ·{" "}
              {l.dateLivraisonPrevue
                ? `prévue le ${formatDate(l.dateLivraisonPrevue)}`
                : "date non communiquée"}
            </Text>
            {attendue ? (
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  router.push({
                    pathname: "/livraisons/[commandeId]",
                    params: { commandeId: String(l.id) },
                  })
                }
                style={styles.bouton}
              >
                <IconeBouton libelle="Confirmer la livraison" texteStyle={styles.boutonTexte} />
                <Text style={styles.boutonTexte}>Confirmer la livraison</Text>
              </Pressable>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  carte: {
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    padding: spacing.md,
    gap: spacing.sm,
  },
  section: { fontWeight: "700", color: colors.text.DEFAULT },
  alerte: {
    color: colors.ambre.texte,
    backgroundColor: colors.ambre.doux,
    borderRadius: 12,
    padding: spacing.sm,
  },
  livraison: {
    gap: 4,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border.DEFAULT,
  },
  ligne: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },
  titre: { flex: 1, fontWeight: "600", color: colors.text.DEFAULT },
  muted: { color: colors.text.muted, fontSize: taille.petit },
  badge: {
    fontSize: taille.legende,
    fontWeight: "700",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: "hidden",
  },
  bouton: {
    flexDirection: "row",
    gap: 8,
    marginTop: spacing.xs,
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.rubrique.chantier.fort,
    alignItems: "center",
    justifyContent: "center",
  },
  boutonTexte: { color: colors.rubrique.chantier.fort, fontWeight: "700" },
});
