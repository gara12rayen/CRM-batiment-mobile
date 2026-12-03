import { useRouter } from "expo-router";
import { taille } from "@/core/theme/taille";
import { ActivityIndicator, ScrollView, StyleSheet, View } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { joursDeRetard } from "@/features/admin-dashboard/models/DashboardAdmin";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { RetourMessage } from "@/shared/components/RetourMessage";
import { formatDate, formatEuros, formatUnite, fullName } from "@/shared/utils/format";
import { estEnRetard, FACTURE_STATUT, titreFacture } from "../models/Facture";
import { useFactureDetailViewModel } from "../viewmodels/useFactureDetailViewModel";

const fr = (n: number) => String(n).replace(".", ",");

/** One invoice (read only): client, amounts, lines, dates, credit notes, PDF. */
export function FactureDetailView({ id }: { id: number }) {
  const router = useRouter();
  const vm = useFactureDetailViewModel(id);

  if (vm.chargement)
    return <ActivityIndicator style={styles.chargement} color={colors.rubrique.suivi.fort} />;
  if (!vm.facture)
    return (
      <View style={styles.page}>{vm.erreur ? <ErrorMessage message={vm.erreur} /> : null}</View>
    );

  const f = vm.facture;
  const s = FACTURE_STATUT[f.statut];
  const retard = joursDeRetard(f.dateEcheance);
  const client = f.nomClient
    ? fullName({ nom: f.nomClient, prenom: f.prenomClient })
    : f.devis
      ? fullName(f.devis.client)
      : "—";
  const ouvrir = (cible: number) =>
    router.push({ pathname: "/factures/[id]", params: { id: String(cible) } });

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.contenu}>
      <View style={styles.carte}>
        <View style={styles.ligne}>
          <Text style={styles.titre}>{titreFacture(f)}</Text>
          <Text style={[styles.badge, { color: s.couleur, backgroundColor: s.fond }]}>
            {s.label}
          </Text>
        </View>
        <Text style={styles.texte}>{client}</Text>
        {f.adresseClient ? <Text style={styles.muted}>{f.adresseClient}</Text> : null}
        {f.devis ? (
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              router.push({ pathname: "/devis/[id]", params: { id: String(f.devis?.id) } })
            }
          >
            <Text style={styles.lien}>Devis {f.devis.reference}</Text>
          </Pressable>
        ) : null}
        {estEnRetard(f, retard) ? (
          <Text style={styles.alerte}>Échue depuis {retard} jour(s)</Text>
        ) : null}
      </View>

      <View style={styles.carte}>
        <Montant label="Total HT" valeur={f.montantHT} />
        <Montant label={`TVA ${fr(f.tauxTVA)} %`} valeur={f.montantTVA} />
        <Montant label="Total TTC" valeur={f.montantTTC} fort />
        {f.avancementCumule !== null ? (
          <Text style={styles.muted}>Avancement cumulé facturé : {fr(f.avancementCumule)} %</Text>
        ) : null}
      </View>

      <View style={styles.carte}>
        <Text style={styles.section}>Dates</Text>
        <DateLigne label="Créée le" valeur={f.date} />
        <DateLigne label="Émise le" valeur={f.dateEmission} />
        <DateLigne label="Envoyée au client le" valeur={f.dateEnvoiClient} />
        <DateLigne label="Échéance" valeur={f.dateEcheance} />
        <DateLigne label="Payée le" valeur={f.datePaiement} />
        {f.conditionsPaiement ? <Text style={styles.muted}>{f.conditionsPaiement}</Text> : null}
        {f.referencePaiement ? (
          <Text style={styles.muted}>Référence du paiement : {f.referencePaiement}</Text>
        ) : null}
      </View>

      <View style={styles.carte}>
        <Text style={styles.section}>Lignes ({f.lignes.length})</Text>
        {f.lignes.map((l) => (
          <View key={l.id} style={styles.ligneFacture}>
            <Text style={styles.texte}>{l.description}</Text>
            <View style={styles.ligne}>
              <Text style={styles.muted}>
                {fr(l.quantite)} {formatUnite(l.unite)} × {formatEuros(l.prixUnitaireHT)}
              </Text>
              <Text style={styles.valeur}>{formatEuros(l.montantHT)} HT</Text>
            </View>
          </View>
        ))}
      </View>

      {f.factureOrigine || f.avoirs.length ? (
        <View style={styles.carte}>
          <Text style={styles.section}>Liens</Text>
          {f.factureOrigine ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => f.factureOrigine && ouvrir(f.factureOrigine.id)}
            >
              <Text style={styles.lien}>
                Annule la facture {f.factureOrigine.reference ?? `#${f.factureOrigine.id}`}
              </Text>
            </Pressable>
          ) : null}
          {f.avoirs.map((a) => (
            <Pressable key={a.id} accessibilityRole="button" onPress={() => ouvrir(a.id)}>
              <Text style={styles.lien}>
                Avoir {a.reference ?? `#${a.id}`} : {formatEuros(a.montantTTC)}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      <RetourMessage retour={vm.retour?.type === "erreur" ? vm.retour : null} />
      <Pressable
        accessibilityRole="button"
        disabled={vm.enCours !== null}
        onPress={() => void vm.ouvrirPdf()}
        style={[styles.bouton, vm.enCours !== null && styles.attenue]}
      >
        <Text style={styles.boutonTexte}>{vm.enCours ? "Ouverture…" : "Ouvrir le PDF"}</Text>
      </Pressable>
      <Text style={styles.note}>Création, envoi et encaissement des factures : version web.</Text>
    </ScrollView>
  );
}

function Montant({ label, valeur, fort }: { label: string; valeur: number; fort?: boolean }) {
  return (
    <View style={styles.ligne}>
      <Text style={fort ? styles.valeur : styles.muted}>{label}</Text>
      <Text style={fort ? styles.total : styles.texte}>{formatEuros(valeur)}</Text>
    </View>
  );
}

function DateLigne({ label, valeur }: { label: string; valeur: string | null }) {
  if (!valeur) return null;
  return (
    <View style={styles.ligne}>
      <Text style={styles.muted}>{label}</Text>
      <Text style={styles.texte}>{formatDate(valeur)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background.DEFAULT },
  contenu: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing["3xl"] },
  chargement: { marginTop: spacing["2xl"] },
  carte: {
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    padding: spacing.md,
    gap: spacing.xs,
  },
  ligne: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },
  titre: { flex: 1, fontSize: taille.sousTitre, fontWeight: "700", color: colors.text.DEFAULT },
  section: { fontWeight: "700", color: colors.text.DEFAULT, marginBottom: spacing.xs },
  texte: { color: colors.text.DEFAULT },
  valeur: { color: colors.text.DEFAULT, fontWeight: "600" },
  total: { color: colors.text.DEFAULT, fontWeight: "700", fontSize: taille.sousTitre },
  muted: { color: colors.text.muted, fontSize: taille.petit },
  lien: { color: colors.rubrique.suivi.fort, fontWeight: "600", paddingVertical: 2 },
  alerte: { color: colors.status.error, fontWeight: "700" },
  ligneFacture: {
    gap: 2,
    paddingVertical: spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border.DEFAULT,
  },
  badge: {
    fontSize: taille.legende,
    fontWeight: "700",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: "hidden",
  },
  bouton: {
    backgroundColor: colors.rubrique.suivi.fort,
    borderRadius: 12,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  boutonTexte: { color: colors.white, fontWeight: "700" },
  attenue: { opacity: 0.5 },
  note: { color: colors.text.muted, fontSize: taille.legende, textAlign: "center" },
});
