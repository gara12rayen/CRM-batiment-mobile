import { useEffect, useState, type ReactNode } from "react";
import { taille } from "@/core/theme/taille";
import { useRouter } from "expo-router";
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text, TextInput } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { Feuille, LigneFeuille, TitreSection } from "@/shared/ui/Feuille";
import { FriseEtapes } from "@/shared/ui/Mesure";
import { IconeBouton } from "@/shared/ui/IconeBouton";

import { useAuth } from "@/features/auth/context/AuthContext";
import { permissions } from "@/features/auth/utils/permissions";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { formatDate, formatEuros, formatUnite, fullName } from "@/shared/utils/format";
import { DevisActions } from "../components/DevisActions";
import { LigneEditModal } from "../components/LigneEditModal";
import { MotifModal } from "@/shared/components/MotifModal";
import { peutDeposerScan } from "@/features/devis-signe/models/DevisSigne";
import { DEVIS_STATUT, TAUX_TVA, type DevisDetail, type DevisStatut } from "../models/Devis";
import { useDevisActionsViewModel } from "../viewmodels/useDevisActionsViewModel";
import { useDevisDetailViewModel } from "../viewmodels/useDevisDetailViewModel";
import { useDevisEditionViewModel } from "../viewmodels/useDevisEditionViewModel";

/** Path of a quote (refused / cancelled ones show no steps). */
const ETAPES_DEVIS = ["Brouillon", "Envoyé", "Accepté", "Signé"];
const ETAPE_DEVIS: Partial<Record<DevisStatut, number>> = {
  BROUILLON: 0,
  REVISE: 0,
  ENVOYE: 1,
  RENVOYE: 1,
  ACCEPTE: 2,
  SIGNE_PAPIER: 2,
  SIGNE: 3,
};

/** A quote: client, lines (editable on a draft), VAT, totals, internal notes and actions (send, WhatsApp, PDF…). */
export function DevisDetailView({
  id,
  footer,
}: {
  id: number;
  footer?: (devis: DevisDetail) => ReactNode;
}) {
  const vm = useDevisDetailViewModel(id);
  const ed = useDevisEditionViewModel(vm.devis, vm.setDevis);
  const ac = useDevisActionsViewModel(vm.devis, vm.setDevis);
  const router = useRouter();
  const { user } = useAuth();
  const peutScanner = !!user && permissions.canScanSignedQuote(user.role);
  const peutAgir = !!user && permissions.canSendQuotes(user.role);
  const peutPdf = !!user && permissions.canDownloadQuotePdf(user.role);
  const d = vm.devis;
  const [notes, setNotes] = useState("");
  useEffect(() => setNotes(d?.notes ?? ""), [d?.notes]);

  if (vm.loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.brand[700]} />
      </View>
    );
  }
  if (!d) {
    return (
      <View style={styles.centered}>
        <ErrorMessage message={vm.error ?? "Devis introuvable."} />
        <Pressable accessibilityRole="button" onPress={vm.retry}>
          <Text style={styles.link}>Réessayer</Text>
        </Pressable>
      </View>
    );
  }

  const statut = DEVIS_STATUT[d.statut] ?? {
    label: d.statut,
    couleur: colors.text.muted,
    fond: colors.surface.muted,
  };
  const montants = d.totalTTC !== undefined;

  return (
    <>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={vm.refreshing} onRefresh={vm.refresh} />}
      >
        {/* The file at a glance: reference and status, client, amount, steps */}
        <View style={styles.entete}>
          <View style={styles.rangee}>
            <Text style={styles.reference}>{d.reference}</Text>
            <Text style={[styles.badge, { color: statut.couleur, backgroundColor: statut.fond }]}>
              {statut.label}
            </Text>
          </View>
          <Text style={styles.client} accessibilityRole="header">
            {fullName(d.client) || "Client"}
          </Text>
          <Text style={styles.muted}>
            Créé le {formatDate(d.dateCreation)}
            {d.createur ? ` par ${fullName(d.createur)}` : ""} · version {d.versionCourante}
            {d.client.adresseChantier ? `\nChantier : ${d.client.adresseChantier}` : ""}
          </Text>
        </View>

        {montants ? (
          <View style={styles.montant}>
            <Text style={styles.montantLibelle}>Total TTC</Text>
            <Text style={styles.montantValeur} adjustsFontSizeToFit numberOfLines={1}>
              {formatEuros(d.totalTTC)}
            </Text>
            <Text style={styles.muted}>
              HT {formatEuros(d.totalHT)} · TVA {formatEuros(d.totalTVA)}
            </Text>
          </View>
        ) : null}

        {ETAPE_DEVIS[d.statut] !== undefined ? (
          <View style={styles.frise}>
            <FriseEtapes etapes={ETAPES_DEVIS} courante={ETAPE_DEVIS[d.statut] ?? 0} />
          </View>
        ) : null}

        {/* Lines */}
        <TitreSection titre="Lignes" droite={String(d.lignes.length)} />
        {!d.lignes.length ? (
          <Text style={[styles.muted, styles.retrait]}>Aucune ligne pour l’instant.</Text>
        ) : (
          <Feuille>
            {d.lignes.map((l, i) => (
              <LigneFeuille
                key={l.id}
                separateur={i > 0}
                titre={l.description ?? "Prestation"}
                detail={[
                  l.optionsChoisies?.length
                    ? l.optionsChoisies.map((o) => `${o.optionNom} : ${o.choixNom}`).join(" · ")
                    : null,
                  `${String(l.quantite).replace(".", ",")} ${formatUnite(l.unite)}${
                    montants ? ` × ${formatEuros(l.prixUnitaireVente)}` : ""
                  }`,
                ]
                  .filter(Boolean)
                  .join("\n")}
                valeur={montants ? formatEuros(l.totalHT) : null}
                onPress={ed.modifiable ? () => ed.ouvrirLigne(l) : undefined}
              />
            ))}
          </Feuille>
        )}
        {ed.modifiable ? (
          <Pressable accessibilityRole="button" onPress={ed.ajouterLigne} style={styles.ajouter}>
            <IconeBouton libelle="Ajouter une ligne" texteStyle={styles.ajouterTexte} />
            <Text style={styles.ajouterTexte}>Ajouter une ligne</Text>
          </Pressable>
        ) : null}

        {/* VAT and totals (hidden for the chef de chantier: the API sends no amount) */}
        {montants ? (
          <View>
            <TitreSection titre="TVA" />
            <View style={styles.chips}>
              {TAUX_TVA.map((t) => {
                const actif = Number(d.tauxTVA) === t;
                return (
                  <Pressable
                    key={t}
                    accessibilityRole="button"
                    accessibilityState={{ selected: actif }}
                    disabled={!ed.modifiable || ed.enregistrement}
                    onPress={() => ed.changerTva(t)}
                    style={[
                      styles.chip,
                      actif && styles.chipActif,
                      !ed.modifiable && !actif && styles.dim,
                    ]}
                  >
                    <Text style={[styles.chipTexte, actif && styles.chipTexteActif]}>
                      {String(t).replace(".", ",")} %
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}
        {/* Internal notes */}
        {d.notes !== undefined ? (
          <View>
            <TitreSection titre="Notes internes" />
            <TextInput
              value={notes}
              onChangeText={setNotes}
              onEndEditing={() => ed.enregistrerNotes(notes)}
              editable={ed.modifiable}
              multiline
              placeholder="Visible seulement par l’équipe"
              placeholderTextColor={colors.text.muted}
              style={styles.notes}
              accessibilityLabel="Notes internes"
            />
          </View>
        ) : null}

        {/* Actions (bureau only: the chef de chantier never sends a quote nor sees the PDF with prices) */}
        {peutAgir || peutPdf ? (
          <DevisActions
            peutPdf={peutPdf}
            dispo={peutAgir ? ac.dispo : null}
            enCours={ac.enCours}
            onPdf={ac.ouvrirPdf}
            onEnvoyer={ac.envoyer}
            onRemettre={ac.remettre}
            onWhatsapp={ac.partagerWhatsapp}
            onRefuser={ac.ouvrirRefus}
            onScanSigne={
              peutScanner && peutDeposerScan(d.statut)
                ? () =>
                    router.push({
                      pathname: "/devis/scan-signe",
                      params: { devisId: String(d.id) },
                    })
                : undefined
            }
          />
        ) : null}

        {footer?.(d)}
      </ScrollView>

      <LigneEditModal
        ligne={ed.ligneOuverte}
        enregistrement={ed.enregistrement}
        onFermer={ed.fermerLigne}
        onEnregistrer={(q, p) => void ed.modifierLigneOuverte(q, p)}
        onSupprimer={ed.supprimerLigneOuverte}
      />
      <MotifModal
        visible={ac.refusOuvert}
        enCours={ac.enCours === "refuser"}
        titre="Le client a refusé le devis"
        bouton="Marquer comme refusé"
        placeholder="Ex. budget trop élevé, a choisi un autre artisan…"
        onFermer={ac.fermerRefus}
        onConfirmer={(m) => void ac.confirmerRefus(m)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  entete: { gap: 4, paddingHorizontal: 8 },
  rangee: { flexDirection: "row", alignItems: "center", gap: 8 },
  montant: { paddingHorizontal: 8, marginTop: spacing.md, gap: 2 },
  montantLibelle: { fontSize: taille.petit, fontWeight: "600", color: colors.text.muted },
  montantValeur: {
    fontSize: taille.chiffre,
    fontWeight: "800",
    letterSpacing: -1.5,
    color: colors.text.DEFAULT,
    fontVariant: ["tabular-nums"],
  },
  frise: { paddingHorizontal: 8, marginTop: spacing.lg },
  retrait: { paddingHorizontal: 8 },
  container: { flex: 1, backgroundColor: colors.background.DEFAULT },
  content: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    gap: spacing.sm,
    paddingBottom: spacing["3xl"],
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
    padding: spacing.lg,
  },
  reference: { fontSize: taille.petit, fontWeight: "700", color: colors.text.muted },
  badge: {
    fontSize: taille.legende,
    fontWeight: "700",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: "hidden",
  },
  client: {
    fontSize: taille.grand,
    fontWeight: "800",
    letterSpacing: -0.5,
    lineHeight: 34,
    color: colors.text.DEFAULT,
  },
  muted: { fontSize: taille.petit, color: colors.text.muted },
  ajouter: {
    flexDirection: "row",
    gap: 6,
    marginTop: spacing.sm,
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.brand[500],
    alignItems: "center",
    justifyContent: "center",
  },
  ajouterTexte: { color: colors.brand[700], fontWeight: "700" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  chipActif: { backgroundColor: colors.brand[700], borderColor: colors.brand[700] },
  chipTexte: { fontSize: taille.petit, fontWeight: "600", color: colors.text.DEFAULT },
  chipTexteActif: { color: colors.white },
  dim: { opacity: 0.4 },
  notes: {
    minHeight: 80,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 12,
    padding: spacing.md,
    fontSize: taille.corps,
    color: colors.text.DEFAULT,
    textAlignVertical: "top",
  },
  link: { color: colors.brand[700], fontWeight: "700" },
});
