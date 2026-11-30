import { useRouter, type Href } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
} from "react-native";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { formatEuros } from "@/shared/utils/format";
import { INDICATEURS, type Indicateur } from "../models/DashboardAdmin";
import { useDashboardAdminViewModel } from "../viewmodels/useDashboardAdminViewModel";

/** Admin home: the 5 key indicators (each opens its detail) and what is waiting for the office. */
export function DashboardAdminView() {
  const router = useRouter();
  const vm = useDashboardAdminViewModel();
  const d = vm.dashboard;

  const cartes: { cle: Indicateur; valeur: string; sous?: string; alerte?: boolean }[] = d
    ? [
        {
          cle: "ca",
          valeur: formatEuros(d.chiffreAffaires.signeMoisHT),
          sous: `HT · ${d.chiffreAffaires.devisSignesMois} devis signé(s)`,
        },
        {
          cle: "conversion",
          valeur: `${d.devis.tauxConversion} %`,
          sous: `sur ${d.periodeJours} jours`,
        },
        {
          cle: "factures",
          valeur: String(d.facturesImpayees.nombre),
          sous: `${formatEuros(d.facturesImpayees.montantTTC)} à encaisser · ${d.facturesImpayees.enRetard.nombre} en retard`,
          alerte: d.facturesImpayees.enRetard.nombre > 0,
        },
        {
          cle: "chantiers",
          valeur: String(d.chantiersEnRetard.nombre),
          alerte: d.chantiersEnRetard.nombre > 0,
        },
        { cle: "commandes", valeur: String(d.commandesEnAttente) },
      ]
    : [];

  const v = vm.validations;
  const aValider = v ? (v.signaturesPapier ?? 0) + v.livraisons + v.depenses : null;
  const inst = vm.installations;

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.contenu}
      refreshControl={<RefreshControl refreshing={vm.rafraichissement} onRefresh={vm.actualiser} />}
    >
      {vm.erreur ? <ErrorMessage message={vm.erreur} /> : null}
      {vm.chargement ? (
        <ActivityIndicator color={colors.brand[700]} style={styles.chargement} />
      ) : null}

      {cartes.map((c) => (
        <Pressable
          key={c.cle}
          accessibilityRole="button"
          accessibilityHint="Ouvrir le détail"
          onPress={() =>
            router.push({ pathname: "/admin/indicateurs/[cle]", params: { cle: c.cle } })
          }
          style={({ pressed }) => [
            styles.carte,
            c.alerte && styles.carteAlerte,
            pressed && styles.appuye,
          ]}
        >
          <Text style={styles.carteTitre}>{INDICATEURS[c.cle]}</Text>
          <Text style={styles.carteValeur}>{c.valeur}</Text>
          {c.sous ? <Text style={styles.carteSous}>{c.sous}</Text> : null}
        </Pressable>
      ))}

      {d ? (
        <>
          <Text style={styles.section}>À traiter</Text>
          <Raccourci
            titre="Validations"
            detail={
              aValider === null
                ? "Signatures papier, livraisons, factures fournisseur"
                : `${aValider} élément(s) : ${v?.signaturesPapier ?? 0} signature(s), ${v?.livraisons ?? 0} livraison(s), ${v?.depenses ?? 0} facture(s)`
            }
            alerte={!!aValider}
            onPress={() => router.push("/admin/validations" as Href)}
          />
          {vm.avecInstallations ? (
            <Raccourci
              titre="Installations déléguées"
              detail={
                inst
                  ? `${inst.enRetard} en retard · ${inst.alerteLivraison} alerte(s) livraison · ${inst.pvAVerifier} PV à vérifier`
                  : "Suivi des poses confiées aux installateurs"
              }
              alerte={!!inst && inst.enRetard + inst.alerteLivraison + inst.pvAVerifier > 0}
              onPress={() => router.push("/installations" as Href)}
            />
          ) : null}
          <Raccourci
            titre="SAV"
            detail={`${d.sav.ouverts} ticket(s) ouvert(s) dont ${d.sav.urgents} urgent(s)`}
            alerte={d.sav.urgents > 0}
            onPress={() => router.push("/(tabs)/sav" as Href)}
          />
          <Raccourci
            titre="Scanner un devis signé"
            detail="QR code du devis papier, puis scan des pages"
            onPress={() => router.push("/devis/scan-signe" as Href)}
          />
        </>
      ) : null}
    </ScrollView>
  );
}

function Raccourci({
  titre,
  detail,
  alerte,
  onPress,
}: {
  titre: string;
  detail: string;
  alerte?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.raccourci,
        alerte && styles.carteAlerte,
        pressed && styles.appuye,
      ]}
    >
      <Text style={styles.raccourciTitre}>{titre} ›</Text>
      <Text style={styles.carteSous}>{detail}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background.DEFAULT },
  contenu: { padding: spacing.md, gap: spacing.sm, paddingBottom: spacing["3xl"] },
  chargement: { marginTop: spacing.lg },
  carte: {
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    padding: spacing.lg,
    gap: 2,
  },
  carteAlerte: { borderLeftWidth: 4, borderLeftColor: colors.status.error },
  appuye: { opacity: 0.75 },
  carteTitre: { color: colors.text.muted, fontSize: 14 },
  carteValeur: { color: colors.text.DEFAULT, fontSize: 28, fontWeight: "700" },
  carteSous: { color: colors.text.muted, fontSize: 13 },
  section: { fontWeight: "700", color: colors.text.DEFAULT, fontSize: 16, marginTop: spacing.md },
  raccourci: {
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    padding: spacing.md,
    gap: 2,
  },
  raccourciTitre: { color: colors.brand[700], fontWeight: "700", fontSize: 15 },
});
