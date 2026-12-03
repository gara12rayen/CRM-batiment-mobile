import { useMemo, useState } from "react";
import { EtatVide } from "@/shared/ui/EtatVide";
import { SqueletteListe } from "@/shared/ui/Squelette";
import { taille } from "@/core/theme/taille";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { useRouter } from "expo-router";

import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { Input } from "@/shared/components/Input";
import { formatDate, fullName } from "@/shared/utils/format";
import { CHANTIER_STATUT } from "../models/Chantier";
import { equipes, filtrerChantiers, PERIODES, type Periode } from "../models/filtresChantiers";
import { FILTRES_CHANTIERS, useChantiersViewModel } from "../viewmodels/useChantiersViewModel";
import { useAuth } from "@/features/auth/context/AuthContext";
import { CocheFiltre } from "@/shared/ui/CocheFiltre";
import { Apparition } from "@/shared/ui/Apparition";
import { LigneFeuille } from "@/shared/ui/Feuille";
import { RegleAvancement } from "@/shared/ui/Mesure";
import { aujourdHui, jourDe } from "@/shared/utils/dates";

/** Liste des chantiers (sans aucun prix) : filtres statut, période et équipe ; toucher un chantier ouvre sa fiche. */
export function ChantiersView() {
  const router = useRouter();
  const vm = useChantiersViewModel();
  const { user } = useAuth();
  const [periode, setPeriode] = useState<Periode>("toutes");
  const [chefId, setChefId] = useState<number | null>(null);
  const listeEquipes = useMemo(() => equipes(vm.chantiers), [vm.chantiers]);
  const visibles = useMemo(
    () => filtrerChantiers(vm.chantiers, periode, chefId),
    [vm.chantiers, periode, chefId],
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Input
          value={vm.search}
          onChangeText={vm.setSearch}
          placeholder="Rechercher (référence, adresse, client)…"
          accessibilityLabel="Rechercher un chantier"
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtres}
        >
          {FILTRES_CHANTIERS.map((f) => {
            const actif = vm.filtre === f.value;
            return (
              <Pressable
                key={f.value}
                accessibilityRole="button"
                accessibilityState={{ selected: actif }}
                onPress={() => vm.setFiltre(f.value)}
                style={[styles.chip, actif && styles.chipActif]}
              >
                <CocheFiltre actif={!!actif} texteStyle={styles.chipTexteActif} />
                <Text style={[styles.chipTexte, actif && styles.chipTexteActif]}>{f.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtres}
        >
          {PERIODES.map((p) => {
            const actif = periode === p.value;
            return (
              <Pressable
                key={p.value}
                accessibilityRole="button"
                accessibilityState={{ selected: actif }}
                onPress={() => setPeriode(p.value)}
                style={[styles.chip, actif && styles.chipActif]}
              >
                <CocheFiltre actif={!!actif} texteStyle={styles.chipTexteActif} />
                <Text style={[styles.chipTexte, actif && styles.chipTexteActif]}>{p.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
        {user?.role !== "CHEF_CHANTIER" && listeEquipes.length > 1 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtres}
          >
            {[{ id: null as number | null, nom: "Toutes les équipes" }, ...listeEquipes].map(
              (e) => {
                const actif = chefId === e.id;
                return (
                  <Pressable
                    key={String(e.id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: actif }}
                    onPress={() => setChefId(e.id)}
                    style={[styles.chip, actif && styles.chipActif]}
                  >
                    <CocheFiltre actif={!!actif} texteStyle={styles.chipTexteActif} />
                    <Text style={[styles.chipTexte, actif && styles.chipTexteActif]}>{e.nom}</Text>
                  </Pressable>
                );
              },
            )}
          </ScrollView>
        ) : null}
      </View>

      {vm.loading ? (
        <View style={styles.liste}>
          <SqueletteListe />
        </View>
      ) : vm.error && !vm.chantiers.length ? (
        <View style={styles.centered}>
          <ErrorMessage message={vm.error} />
          <Pressable accessibilityRole="button" onPress={vm.retry}>
            <Text style={styles.link}>Réessayer</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={visibles}
          keyExtractor={(c) => String(c.id)}
          contentContainerStyle={styles.liste}
          refreshControl={<RefreshControl refreshing={vm.refreshing} onRefresh={vm.refresh} />}
          onEndReached={vm.chargerPlus}
          onEndReachedThreshold={0.4}
          ListEmptyComponent={
            <EtatVide
              icone="construct"
              titre="Aucun chantier ici"
              texte="Un chantier se crée quand un devis est signé. Changez de filtre pour voir les autres."
            />
          }
          ListFooterComponent={
            vm.loadingMore ? (
              <ActivityIndicator color={colors.rubrique.chantier.fort} style={styles.loader} />
            ) : null
          }
          renderItem={({ item: c, index }) => {
            const s = CHANTIER_STATUT[c.statut];
            const fin = jourDe(c.dateFin);
            const enRetard =
              fin !== null &&
              fin < aujourdHui() &&
              !["TERMINE", "CLOTURE", "ANNULE"].includes(c.statut);
            return (
              <Apparition index={index}>
                <LigneFeuille
                  premier={index === 0}
                  dernier={index === visibles.length - 1}
                  statut={enRetard ? colors.status.error : (s?.couleur ?? colors.border.strong)}
                  titre={`${c.reference} — ${fullName(c.client) || "Client"}`}
                  detail={`${c.adresse}${c.chefChantier ? ` · ${fullName(c.chefChantier)}` : ""} · ${
                    c.nombreTaches
                  } tâche${c.nombreTaches > 1 ? "s" : ""}`}
                  valeur={`${c.avancement} %`}
                  sousValeur={
                    enRetard ? "en retard" : c.dateFin ? `fin ${formatDate(c.dateFin)}` : s?.label
                  }
                  couleurValeur={enRetard ? colors.status.errorText : undefined}
                  enDessous={
                    <RegleAvancement
                      pourcentage={c.avancement}
                      couleur={enRetard ? colors.status.error : colors.brand[700]}
                    />
                  }
                  onPress={() =>
                    router.push({ pathname: "/chantiers/[id]", params: { id: String(c.id) } })
                  }
                  accessibilityLabel={`Chantier ${c.reference}, ${c.avancement} %${enRetard ? ", en retard" : ""}`}
                />
              </Apparition>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background.DEFAULT },
  header: {
    paddingHorizontal: spacing.md,
    paddingTop: 4,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  filtres: { gap: spacing.sm, paddingVertical: 2 },
  chip: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    backgroundColor: colors.surface.DEFAULT,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  chipActif: {
    backgroundColor: colors.rubrique.chantier.fort,
    borderColor: colors.rubrique.chantier.fort,
  },
  chipTexte: { fontSize: taille.petit, fontWeight: "600", color: colors.text.DEFAULT },
  chipTexteActif: { color: colors.white },
  liste: { paddingHorizontal: spacing.md, paddingTop: spacing.sm, paddingBottom: spacing["3xl"] },
  loader: { marginVertical: spacing.xl },
  centered: { alignItems: "center", gap: spacing.md, padding: spacing.lg },
  link: { color: colors.rubrique.chantier.fort, fontWeight: "700" },
  vide: { textAlign: "center", color: colors.text.muted, marginTop: spacing.xl },
});
