import { useRouter } from "expo-router";
import { taille } from "@/core/theme/taille";
import { ActivityIndicator, FlatList, ScrollView, StyleSheet, View } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text, TextInput } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { DEVIS_STATUT } from "@/features/devis/models/Devis";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { QrScanner } from "@/shared/qr/QrScanner";
import { EnvoiPages } from "@/shared/scan/EnvoiPages";
import { formatEuros, fullName } from "@/shared/utils/format";
import type { DevisResume } from "../models/DevisSigne";
import { useScanDevisSigneViewModel } from "../viewmodels/useScanDevisSigneViewModel";
import { IconeBouton } from "@/shared/ui/IconeBouton";

/** Quote signed on paper: QR (or manual choice) → pages → one PDF → sent to the office. */
export function ScanDevisSigneView({ devisId }: { devisId?: number }) {
  const router = useRouter();
  const vm = useScanDevisSigneViewModel(devisId);

  if (vm.etape === "fini" && vm.devis) {
    return (
      <View style={[styles.page, styles.contenu]}>
        <View style={styles.succes}>
          <Text style={styles.succesTitre}>Scan envoyé</Text>
          <Text style={styles.valeur}>
            {vm.devis.reference} passe en « Signé papier à vérifier ». L’administrateur compare le
            scan avec le devis puis le valide.
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            router.replace({ pathname: "/devis/[id]", params: { id: String(vm.devis?.id) } })
          }
          style={styles.bouton}
        >
          <IconeBouton libelle="Voir le devis" texteStyle={styles.boutonTexte} />
          <Text style={styles.boutonTexte}>Voir le devis</Text>
        </Pressable>
        {!devisId ? (
          <Pressable accessibilityRole="button" onPress={vm.recommencer} style={styles.secondaire}>
            <Text style={styles.secondaireTexte}>Scanner un autre devis</Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  if (vm.etape === "choix") {
    return (
      <FlatList
        style={styles.page}
        contentContainerStyle={styles.contenu}
        data={vm.resultats}
        keyExtractor={(d) => String(d.id)}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={styles.entete}>
            <Text style={styles.aide}>Devis envoyés au client, en attente de signature.</Text>
            <TextInput
              value={vm.recherche}
              onChangeText={vm.setRecherche}
              placeholder="Référence ou nom du client"
              placeholderTextColor={colors.text.muted}
              style={styles.input}
              accessibilityLabel="Rechercher un devis"
              autoFocus
            />
            {vm.erreur ? <ErrorMessage message={vm.erreur} /> : null}
            {vm.rechercheEnCours ? <ActivityIndicator color={colors.brand[700]} /> : null}
          </View>
        }
        ListEmptyComponent={
          !vm.rechercheEnCours ? (
            <Text style={styles.vide}>Aucun devis en attente de signature.</Text>
          ) : null
        }
        ListFooterComponent={
          <Pressable accessibilityRole="button" onPress={vm.retourQr} style={styles.secondaire}>
            <Text style={styles.secondaireTexte}>Revenir au scan du QR code</Text>
          </Pressable>
        }
        renderItem={({ item }) => <LigneDevis devis={item} onPress={() => vm.choisir(item)} />}
      />
    );
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.contenu}>
      {vm.etape === "qr" ? (
        <>
          <Text style={styles.etape}>1. QR code du devis</Text>
          <QrScanner
            attendu="DEV"
            onLu={vm.qrLu}
            onRepli={vm.allerAuChoix}
            message={vm.messageQr}
            enCours={vm.verification}
          />
          {vm.erreur ? <ErrorMessage message={vm.erreur} /> : null}
        </>
      ) : (
        <>
          {vm.devis ? (
            <LigneDevis devis={vm.devis} />
          ) : (
            <ActivityIndicator color={colors.brand[700]} />
          )}
          {vm.erreur ? <ErrorMessage message={vm.erreur} /> : null}
          <EnvoiPages
            envoiScan={vm.envoiScan}
            titre={devisId ? "Pages signées" : "2. Pages signées"}
            aide="Photographiez chaque page, signature et « Bon pour accord » bien visibles, sans rature."
            libelle="Envoyer le devis signé"
            bloque={!vm.signable}
            onEnvoyer={() => void vm.envoyer()}
          />
          {!devisId ? (
            <Pressable
              accessibilityRole="button"
              disabled={vm.envoiScan.occupe}
              onPress={vm.recommencer}
              style={styles.secondaire}
            >
              <Text style={styles.secondaireTexte}>Changer de devis</Text>
            </Pressable>
          ) : null}
        </>
      )}
    </ScrollView>
  );
}

function LigneDevis({ devis: d, onPress }: { devis: DevisResume; onPress?: () => void }) {
  const s = DEVIS_STATUT[d.statut];
  const contenu = (
    <>
      <View style={styles.ligne}>
        <Text style={styles.titre}>
          {d.reference} – v{d.versionCourante}
        </Text>
        {s ? (
          <Text style={[styles.badge, { color: s.couleur, backgroundColor: s.fond }]}>
            {s.label}
          </Text>
        ) : null}
      </View>
      <Text style={styles.muted}>
        {fullName(d.client)} · {formatEuros(d.totalTTC)} TTC
      </Text>
    </>
  );
  if (!onPress) return <View style={styles.carte}>{contenu}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.carte, pressed && styles.appuye]}
    >
      {contenu}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background.DEFAULT },
  contenu: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing["3xl"] },
  entete: { gap: spacing.sm },
  etape: { fontWeight: "700", fontSize: taille.corps, color: colors.text.DEFAULT },
  aide: { color: colors.text.muted },
  input: {
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 12,
    padding: spacing.md,
    color: colors.text.DEFAULT,
    backgroundColor: colors.surface.DEFAULT,
  },
  vide: { color: colors.text.muted, textAlign: "center", paddingVertical: spacing.xl },
  carte: {
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    padding: spacing.md,
    gap: 4,
  },
  appuye: { opacity: 0.75 },
  ligne: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },
  titre: { flex: 1, fontWeight: "700", color: colors.text.DEFAULT },
  valeur: { color: colors.text.DEFAULT },
  muted: { color: colors.text.muted, fontSize: taille.legende },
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
    backgroundColor: colors.brand[700],
    borderRadius: 12,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md,
  },
  boutonTexte: { color: colors.white, fontWeight: "700" },
  secondaire: { paddingVertical: spacing.md, alignItems: "center" },
  secondaireTexte: { color: colors.brand[700], fontWeight: "600" },
  succes: { backgroundColor: colors.status.successSoft, borderRadius: 12, padding: spacing.lg, gap: spacing.xs },
  succesTitre: { color: colors.status.success, fontWeight: "700", fontSize: taille.corps },
});
