import type { ReactNode } from "react";
import { SqueletteAccueil } from "@/shared/ui/Squelette";
import { taille } from "@/core/theme/taille";
import { ActionsRapidesChef } from "../components/ActionsRapidesChef";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { Text } from "@/shared/ui/Text";
import { useRouter } from "expo-router";

import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { CHANTIER_STATUT } from "@/features/chantiers/models/Chantier";
import { formatDate, fullName } from "@/shared/utils/format";
import { jourDe } from "@/shared/utils/dates";
import { COMMANDE_STATUT, SAV_PRIORITE, SAV_STATUT, type Bloc } from "../models/ChefDashboard";
import { useChefDashboardViewModel } from "../viewmodels/useChefDashboardViewModel";
import { BandeauAFaire } from "@/shared/ui/BandeauAFaire";
import { Apparition } from "@/shared/ui/Apparition";
import { Feuille, LigneFeuille, TitreSection } from "@/shared/ui/Feuille";
import { ChiffresDuJour, RegleAvancement } from "@/shared/ui/Mesure";

/** Nombre d'éléments montrés par bloc (le total reste affiché dans l'en-tête). */
const MAX_PAR_BLOC = 5;

function Badge({ label, couleur, fond }: { label: string; couleur: string; fond: string }) {
  return <Text style={[styles.badge, { color: couleur, backgroundColor: fond }]}>{label}</Text>;
}

/** A block: heading with its total, then one sheet of rows (or the empty / error line). */
function Section<T>({
  titre,
  bloc,
  vide,
  lien,
  onLien,
  children,
}: {
  titre: string;
  bloc: Bloc<T>;
  vide: string;
  lien?: string;
  onLien?: () => void;
  children: (items: T[]) => ReactNode;
}) {
  return (
    <View>
      <TitreSection
        titre={titre}
        droite={lien ?? (bloc.erreur ? "—" : String(bloc.total))}
        onDroite={onLien}
      />
      {bloc.erreur ? (
        <Text style={styles.erreur}>{bloc.erreur}</Text>
      ) : bloc.donnees.length ? (
        <Feuille>
          {children(bloc.donnees.slice(0, MAX_PAR_BLOC))}
          {bloc.total > MAX_PAR_BLOC ? (
            <Text style={styles.plus}>et {bloc.total - MAX_PAR_BLOC} de plus</Text>
          ) : null}
        </Feuille>
      ) : (
        <Text style={styles.vide}>{vide}</Text>
      )}
    </View>
  );
}

/**
 * Field home (chef de chantier): the figures of the day under a dark rule, what is waiting,
 * then today's job sites with their progress ruler, late tasks, deliveries and after-sales.
 */
export function ChefDashboardView() {
  const router = useRouter();
  const vm = useChefDashboardViewModel();
  const ouvrirTaches = (chantierId: number) =>
    router.push({ pathname: "/chantiers/taches", params: { chantierId: String(chantierId) } });

  if (vm.loading) {
    return (
      <View style={styles.squelette}>
        <SqueletteAccueil />
      </View>
    );
  }

  const chantiers = vm.chantiersDuJour.total;
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={vm.refreshing} onRefresh={vm.refresh} />}
    >
      <Text style={styles.phrase}>
        {vm.chantiersDuJour.erreur
          ? "Le planning du jour n’a pas pu être chargé."
          : chantiers === 0
            ? "Aucun chantier prévu aujourd’hui."
            : `${chantiers} chantier${chantiers > 1 ? "s" : ""} vous attend${chantiers > 1 ? "ent" : ""} aujourd’hui.`}
      </Text>

      <ChiffresDuJour
        chiffres={[
          { valeur: vm.chantiersDuJour.erreur ? null : chantiers, libelle: "chantiers" },
          {
            valeur: vm.tachesEnRetard.erreur ? null : vm.tachesEnRetard.total,
            libelle: "en retard",
            alerte: true,
          },
          { valeur: vm.livraisons.erreur ? null : vm.livraisons.total, libelle: "livraisons" },
          { valeur: vm.sav.erreur ? null : vm.sav.total, libelle: "SAV", alerte: true },
        ]}
      />

      {vm.tachesEnRetard.total > 0 && vm.tachesEnRetard.donnees[0] ? (
        <View style={styles.espace}>
          <BandeauAFaire
            titre={`${vm.tachesEnRetard.total} tâche${vm.tachesEnRetard.total > 1 ? "s" : ""} en retard`}
            detail={`La plus ancienne : ${vm.tachesEnRetard.donnees[0].libelle}`}
            action="Voir"
            onPress={() => ouvrirTaches(vm.tachesEnRetard.donnees[0].chantier.id)}
          />
        </View>
      ) : null}

      <Section
        titre="Aujourd’hui"
        bloc={vm.chantiersDuJour}
        vide="Aucun chantier prévu aujourd’hui."
        lien="Planning"
        onLien={() => router.push("/(tabs)/planning")}
      >
        {(items) =>
          items.map((c, i) => {
            const s = CHANTIER_STATUT[c.statut];
            return (
              <Apparition key={c.id} index={i}>
                <LigneFeuille
                  separateur={i > 0}
                  statut={colors.brand[700]}
                  titre={`${c.reference} — ${fullName(c.client) || "Client"}`}
                  detail={`${c.adresse} · ${c.nombreTaches} tâche${c.nombreTaches > 1 ? "s" : ""}`}
                  valeur={`${c.avancement} %`}
                  sousValeur={s?.label}
                  enDessous={<RegleAvancement pourcentage={c.avancement} />}
                  onPress={() => ouvrirTaches(c.id)}
                />
              </Apparition>
            );
          })
        }
      </Section>

      <View style={styles.espace}>
        <ActionsRapidesChef />
      </View>

      <Section titre="Tâches en retard" bloc={vm.tachesEnRetard} vide="Aucune tâche en retard.">
        {(items) =>
          items.map((t, i) => (
            <LigneFeuille
              key={t.id}
              separateur={i > 0}
              statut={colors.status.error}
              titre={t.libelle}
              detail={`${t.chantier.reference} · ${t.avancement} %${
                t.intervenants.length
                  ? ` · ${t.intervenants.map((x) => fullName(x)).join(", ")}`
                  : ""
              }`}
              valeur={formatDate(t.dateFin ?? t.dateDebut)}
              sousValeur="prévue"
              couleurValeur={colors.status.errorText}
              onPress={() => ouvrirTaches(t.chantier.id)}
            />
          ))
        }
      </Section>

      <Section titre="Livraisons attendues" bloc={vm.livraisons} vide="Aucune livraison attendue.">
        {(items) =>
          items.map((c, i) => {
            const prevue = jourDe(c.dateLivraisonPrevue);
            const enRetard = prevue !== null && prevue < vm.jour;
            return (
              <LigneFeuille
                key={c.id}
                separateur={i > 0}
                statut={enRetard ? colors.status.error : colors.border.strong}
                titre={c.fournisseur.nom}
                detail={`${c.reference} · ${COMMANDE_STATUT[c.statutLivraison] ?? c.statutLivraison}${
                  c.chantier ? ` · ${c.chantier.reference}` : ""
                }`}
                valeur={c.dateLivraisonPrevue ? formatDate(c.dateLivraisonPrevue) : "à confirmer"}
                couleurValeur={enRetard ? colors.status.errorText : undefined}
                onPress={c.chantier ? () => c.chantier && ouvrirTaches(c.chantier.id) : undefined}
              />
            );
          })
        }
      </Section>

      <Section titre="SAV ouverts" bloc={vm.sav} vide="Aucun ticket SAV ouvert.">
        {(items) =>
          items.map((s, i) => {
            const p = SAV_PRIORITE[s.priorite];
            return (
              <LigneFeuille
                key={s.id}
                separateur={i > 0}
                statut={p?.couleur ?? colors.border.strong}
                titre={s.titre}
                detail={`${s.reference} · ${s.client.nom} · ${SAV_STATUT[s.statut] ?? s.statut}`}
                badge={p ? <Badge {...p} /> : null}
                onPress={
                  s.chantierId ? () => s.chantierId && ouvrirTaches(s.chantierId) : undefined
                }
              />
            );
          })
        }
      </Section>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  squelette: { flex: 1, padding: spacing.lg, backgroundColor: colors.background.DEFAULT },
  container: { flex: 1, backgroundColor: colors.background.DEFAULT },
  content: { paddingHorizontal: spacing.md, paddingTop: 2, paddingBottom: spacing["3xl"] },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background.DEFAULT,
  },
  phrase: {
    fontSize: taille.corps,
    color: colors.text.muted,
    paddingHorizontal: 8,
    marginBottom: spacing.md,
  },
  espace: { marginTop: spacing.md },
  badge: {
    fontSize: taille.legende,
    fontWeight: "700",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: "hidden",
  },
  erreur: { fontSize: taille.petit, color: colors.status.errorText, paddingHorizontal: 8 },
  vide: { fontSize: taille.petit, color: colors.text.muted, paddingHorizontal: 8 },
  plus: {
    fontSize: taille.petit,
    color: colors.text.muted,
    textAlign: "center",
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth * 2,
    borderTopColor: colors.border.DEFAULT,
  },
});
