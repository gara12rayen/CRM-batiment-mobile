import { useState } from "react";
import { taille } from "@/core/theme/taille";
import { useRouter, type Href } from "expo-router";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, View } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { getErrorMessage } from "@/core/api/api-client";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { useAuth } from "@/features/auth/context/AuthContext";
import { permissions } from "@/features/auth/utils/permissions";
import { CHANTIER_STATUT } from "@/features/chantiers/models/Chantier";
import { creerBrouillonChef } from "@/features/devis-ia/services/brouillonChef.service";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { PlaceholderView } from "@/shared/components/PlaceholderView";
import { fullName } from "@/shared/utils/format";
import { appeler, itineraire } from "@/shared/utils/liens";
import { ModifierChantierModal } from "../components/ModifierChantierModal";
import {
  ACTIONS_STATUT,
  mesTaches,
  piecesDuPlan,
  type ActionStatut,
} from "../models/ChantierFiche";
import { TACHE_STATUT, type TacheStatut } from "@/features/chantiers/models/Tache";
import { useChantierFicheViewModel, versDateFr } from "../viewmodels/useChantierFicheViewModel";
import { Icone } from "@/shared/ui/Icone";
import { RegleAvancement } from "@/shared/ui/Mesure";

/** Job site sheet: client, address, dates, team, documents, 2D plan, and the field actions. */
export function ChantierFicheView({ id }: { id: number }) {
  const vm = useChantierFicheViewModel(id);
  const { user } = useAuth();
  const router = useRouter();
  const [edition, setEdition] = useState(false);
  const [brouillon, setBrouillon] = useState(false);
  const f = vm.fiche;

  if (vm.loading) {
    return (
      <View style={styles.centre}>
        <ActivityIndicator size="large" color={colors.rubrique.chantier.fort} />
      </View>
    );
  }
  if (vm.refuse) {
    return (
      <PlaceholderView
        title="Accès refusé"
        description="Ce chantier ne fait pas partie de vos chantiers."
      />
    );
  }
  if (!f || !user) {
    return (
      <View style={styles.centre}>
        <ErrorMessage message={vm.erreur ?? "Chantier introuvable."} />
        <Pressable accessibilityRole="button" onPress={() => void vm.recharger()}>
          <Text style={styles.lien}>Réessayer</Text>
        </Pressable>
      </View>
    );
  }

  const s = CHANTIER_STATUT[f.statut];
  const ferme = f.statut === "CLOTURE" || f.statut === "ANNULE";
  const pieces = piecesDuPlan(f.plan2d);
  const role = user.role;
  const chef = role === "CHEF_CHANTIER";
  const p = { chantierId: String(f.id) };

  const liens: { label: string; detail: string; href: Href; visible: boolean }[] = [
    {
      label: "Tâches",
      detail: `${f.taches.length} tâche(s)`,
      href: { pathname: "/chantiers/taches", params: p },
      visible: !vm.sousTraitant,
    },
    {
      label: "Photos et rapports",
      detail: "Avant / après, rapports du jour",
      href: { pathname: "/chantiers/photos", params: p },
      visible: permissions.canReadPhotosChantier(role),
    },
    {
      label: "Livraisons",
      detail: "Bon de livraison, écarts",
      href: { pathname: "/chantiers/livraisons", params: p },
      visible: !vm.sousTraitant && permissions.canReceiveDelivery(role),
    },
    {
      label: "Facture fournisseur",
      detail: "Photographier une facture",
      href: { pathname: "/depenses/nouvelle", params: p },
      visible: permissions.canSendSupplierInvoice(role) && !ferme,
    },
    {
      label: "Ticket SAV",
      detail: "Signaler un problème après travaux",
      href: { pathname: "/sav/nouveau", params: p },
      visible: permissions.canCreateSav(role) && (f.statut === "TERMINE" || f.statut === "CLOTURE"),
    },
  ];

  const changer = (a: ActionStatut) => {
    if (!a.confirmer) {
      void vm.changerStatut(a.action);
      return;
    }
    Alert.alert(a.label, a.confirmer, [
      { text: "Annuler", style: "cancel" },
      { text: "Confirmer", onPress: () => void vm.changerStatut(a.action) },
    ]);
  };

  async function preparerDevis() {
    if (!f?.client.id) return;
    setBrouillon(true);
    try {
      const d = await creerBrouillonChef({ clientId: f.client.id });
      router.push({ pathname: "/devis/ia", params: { id: String(d.id) } });
    } catch (e) {
      Alert.alert("Brouillon impossible", getErrorMessage(e));
    } finally {
      setBrouillon(false);
    }
  }

  return (
    <>
      <ScrollView style={styles.page} contentContainerStyle={styles.contenu}>
        {/* Head: reference and status, client, big progress on a graduated ruler */}
        <View style={styles.entete}>
          <View style={styles.rangeeEntete}>
            <Text style={styles.reference}>{f.reference}</Text>
            {s ? (
              <Text style={[styles.badge, { color: s.couleur, backgroundColor: s.fond }]}>
                {s.label}
              </Text>
            ) : null}
          </View>
          <Text style={styles.grandTitre} accessibilityRole="header">
            {fullName(f.client) || f.client.nom}
          </Text>
          <Text style={styles.muted}>{f.adresse}</Text>
          <View style={styles.progression}>
            <Text style={styles.pourcentGrand}>{Math.round(f.avancement)} %</Text>
            <Text style={styles.muted}>
              du {versDateFr(f.dateDebut) || "—"} au {versDateFr(f.dateFin) || "—"}
            </Text>
          </View>
          <RegleAvancement pourcentage={f.avancement} />
          {f.description ? (
            <Text style={[styles.texte, styles.description]}>{f.description}</Text>
          ) : null}
        </View>

        {/* Client and place */}
        <View style={styles.carte}>
          <Text style={styles.titre}>Client</Text>
          <Text style={styles.nom}>{fullName(f.client) || f.client.nom}</Text>
          <Text style={styles.texte}>{f.adresse}</Text>
          <View style={styles.rangee}>
            {f.client.telephone ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => appeler(f.client.telephone!)}
                style={[styles.petit, styles.outline]}
              >
                <Icone nom="call" actif taille={18} couleur={colors.brand[700]} />
                <Text style={styles.outlineTexte}>Appeler</Text>
              </Pressable>
            ) : null}
            <Pressable
              accessibilityRole="button"
              onPress={() => itineraire(f.adresse)}
              style={[styles.petit, styles.outline]}
            >
              <Icone nom="navigate" actif taille={18} couleur={colors.brand[700]} />
              <Text style={styles.outlineTexte}>Itinéraire</Text>
            </Pressable>
          </View>
        </View>

        {/* Dates and team */}
        <View style={styles.carte}>
          <View style={styles.ligneEntre}>
            <Text style={styles.titre}>Dates et équipe</Text>
            {vm.peutModifier && !ferme ? (
              <Pressable accessibilityRole="button" onPress={() => setEdition(true)} hitSlop={8}>
                <Text style={styles.lien}>Modifier</Text>
              </Pressable>
            ) : null}
          </View>
          <Text style={styles.texte}>
            Du {versDateFr(f.dateDebut) || "—"} au {versDateFr(f.dateFin) || "—"}
          </Text>
          {f.chefChantier ? (
            <View style={styles.ligneEntre}>
              <Text style={styles.texte}>Chef : {fullName(f.chefChantier)}</Text>
              {f.chefChantier.telephone && !chef ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => appeler(f.chefChantier!.telephone!)}
                  hitSlop={8}
                >
                  <Text style={styles.lien}>Appeler</Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}
          {f.notes ? <Text style={styles.muted}>Notes : {f.notes}</Text> : null}
        </View>

        {/* Status */}
        {vm.peutModifier && ACTIONS_STATUT[f.statut]?.length ? (
          <View style={styles.rangee}>
            {ACTIONS_STATUT[f.statut]!.map((a) => (
              <Pressable
                key={a.action}
                accessibilityRole="button"
                disabled={vm.action !== null}
                onPress={() => changer(a)}
                style={[
                  styles.bouton,
                  a.action === "suspendre" ? styles.outline : styles.primaire,
                  vm.action !== null && styles.dim,
                ]}
              >
                <Text style={a.action === "suspendre" ? styles.outlineTexte : styles.primaireTexte}>
                  {vm.action === a.action ? "…" : a.label}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        {vm.erreur ? <ErrorMessage message={vm.erreur} /> : null}

        {/* Sous-traitant: his tasks, each opens the task and its comment thread */}
        {vm.sousTraitant ? (
          <View style={styles.carte}>
            <Text style={styles.nom}>Mes tâches</Text>
            {mesTaches(f.taches).length ? (
              mesTaches(f.taches).map((t) => (
                <Pressable
                  key={t.id}
                  accessibilityRole="button"
                  onPress={() =>
                    router.push({
                      pathname: "/chantiers/ma-tache",
                      params: { chantierId: String(f.id), tacheId: String(t.id) },
                    })
                  }
                  style={({ pressed }) => [styles.lienLigne, pressed && styles.pressed]}
                >
                  <View style={styles.flex}>
                    <Text style={styles.nom}>{t.libelle}</Text>
                    <Text style={styles.muted}>
                      {TACHE_STATUT[t.statut as TacheStatut]?.label ?? t.statut} · {t.avancement} %
                      · commentaires
                    </Text>
                  </View>
                </Pressable>
              ))
            ) : (
              <Text style={styles.muted}>Aucune tâche ne vous est affectée sur ce chantier.</Text>
            )}
          </View>
        ) : null}

        {/* Field actions */}
        <View style={styles.carte}>
          {liens
            .filter((l) => l.visible)
            .map((l) => (
              <Pressable
                key={l.label}
                accessibilityRole="button"
                onPress={() => router.push(l.href)}
                style={({ pressed }) => [styles.lienLigne, pressed && styles.pressed]}
              >
                <View style={styles.flex}>
                  <Text style={styles.nom}>{l.label}</Text>
                  <Text style={styles.muted}>{l.detail}</Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </Pressable>
            ))}
          {chef && permissions.canCreateChefDraft(role) && !ferme ? (
            <Pressable
              accessibilityRole="button"
              disabled={brouillon}
              onPress={() => void preparerDevis()}
              style={({ pressed }) => [styles.lienLigne, (pressed || brouillon) && styles.pressed]}
            >
              <View style={styles.flex}>
                <Text style={styles.nom}>Préparer un devis</Text>
                <Text style={styles.muted}>Travaux en plus demandés par le client (Devis IA)</Text>
              </View>
              {brouillon ? <ActivityIndicator /> : <Text style={styles.chevron}>›</Text>}
            </Pressable>
          ) : null}
        </View>

        {/* Documents */}
        <View style={styles.carte}>
          <Text style={styles.titre}>Documents</Text>
          {!f.documents.length ? <Text style={styles.muted}>Aucun document.</Text> : null}
          {f.documents.map((d) => (
            <Pressable
              key={d.id}
              accessibilityRole="button"
              disabled={vm.ouverture !== null}
              onPress={() => void vm.ouvrirDocument(d)}
              style={({ pressed }) => [styles.lienLigne, pressed && styles.pressed]}
            >
              <View style={styles.flex}>
                <Text style={styles.nom}>{d.nom}</Text>
                <Text style={styles.muted}>{d.type}</Text>
              </View>
              {vm.ouverture === d.id ? (
                <ActivityIndicator />
              ) : (
                <Text style={styles.lien}>Ouvrir</Text>
              )}
            </Pressable>
          ))}
        </View>

        {/* 2D plan, read only */}
        {f.plan2d ? (
          <View style={styles.carte}>
            <Text style={styles.titre}>Plan 2D</Text>
            {pieces.length ? (
              pieces.map((pc, i) => (
                <View key={`${pc.nom}-${i}`} style={styles.ligneEntre}>
                  <Text style={styles.texte}>{pc.nom}</Text>
                  {pc.detail ? <Text style={styles.muted}>{pc.detail}</Text> : null}
                </View>
              ))
            ) : (
              <Text style={styles.muted}>
                Plan disponible : consultez-le en grand sur le site web.
              </Text>
            )}
          </View>
        ) : null}
      </ScrollView>

      <ModifierChantierModal
        visible={edition}
        dateDebut={f.dateDebut}
        dateFin={f.dateFin}
        notes={f.notes ?? null}
        enCours={vm.action === "modifier"}
        onFermer={() => setEdition(false)}
        onEnregistrer={vm.enregistrer}
      />
    </>
  );
}

const styles = StyleSheet.create({
  entete: { gap: 4, paddingHorizontal: 8, paddingBottom: spacing.sm },
  rangeeEntete: { flexDirection: "row", alignItems: "center", gap: 8 },
  grandTitre: {
    fontSize: taille.grand,
    fontWeight: "800",
    letterSpacing: -0.5,
    lineHeight: 34,
    color: colors.text.DEFAULT,
  },
  progression: { flexDirection: "row", alignItems: "baseline", gap: 10, marginTop: spacing.sm },
  pourcentGrand: {
    fontSize: taille.grand,
    fontWeight: "800",
    letterSpacing: -1,
    color: colors.text.DEFAULT,
    fontVariant: ["tabular-nums"],
  },
  description: { marginTop: spacing.sm },
  page: { flex: 1, backgroundColor: colors.background.DEFAULT },
  contenu: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    gap: spacing.md,
    paddingBottom: spacing["3xl"],
  },
  centre: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
    gap: spacing.md,
  },
  carte: {
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.border.DEFAULT,
    padding: spacing.md,
    gap: spacing.sm,
  },
  ligneEntre: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  rangee: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  reference: { fontSize: taille.petit, fontWeight: "700", color: colors.text.muted },
  badge: {
    fontSize: taille.legende,
    fontWeight: "700",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: "hidden",
  },
  titre: { fontSize: taille.corps, fontWeight: "700", color: colors.text.DEFAULT },
  nom: { fontSize: taille.corps, fontWeight: "600", color: colors.text.DEFAULT },
  texte: { color: colors.text.DEFAULT, lineHeight: 20 },
  muted: { color: colors.text.muted, fontSize: taille.petit },
  lien: { color: colors.rubrique.chantier.fort, fontWeight: "700" },
  lienLigne: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.md,
    minHeight: 56,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border.DEFAULT,
  },
  chevron: { fontSize: taille.titre, color: colors.text.muted },
  flex: { flex: 1 },
  pressed: { opacity: 0.6 },
  petit: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 10,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    minHeight: 44,
    justifyContent: "center",
  },
  bouton: {
    flexGrow: 1,
    borderRadius: 12,
    padding: spacing.md,
    alignItems: "center",
    minHeight: 52,
    justifyContent: "center",
  },
  primaire: { backgroundColor: colors.rubrique.chantier.fort },
  primaireTexte: { color: colors.white, fontWeight: "700" },
  outline: {
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    backgroundColor: colors.surface.DEFAULT,
  },
  outlineTexte: { color: colors.rubrique.chantier.fort, fontWeight: "600" },
  dim: { opacity: 0.5 },
});
