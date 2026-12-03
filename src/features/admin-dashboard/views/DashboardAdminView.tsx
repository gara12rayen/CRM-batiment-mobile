import { useRouter, type Href } from "expo-router";
import { SqueletteAccueil } from "@/shared/ui/Squelette";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { Button } from "@/shared/components/Button";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { BandeauAFaire } from "@/shared/ui/BandeauAFaire";
import { Feuille, LigneFeuille, TitreSection } from "@/shared/ui/Feuille";
import { ChiffresDuJour } from "@/shared/ui/Mesure";
import { Puce } from "@/shared/ui/Puce";
import { formatEuros } from "@/shared/utils/format";
import { INDICATEURS, type Indicateur } from "../models/DashboardAdmin";
import { useDashboardAdminViewModel } from "../viewmodels/useDashboardAdminViewModel";

/** Admin home: the 5 key indicators (each opens its detail) and what is waiting for the office. */
export function DashboardAdminView() {
  const router = useRouter();
  const vm = useDashboardAdminViewModel();
  const d = vm.dashboard;

  const v = vm.validations;
  const aValider = v ? (v.signaturesPapier ?? 0) + v.livraisons + v.depenses : null;
  const inst = vm.installations;

  const kpi = d
    ? {
        ca: {
          valeur: formatEuros(d.chiffreAffaires.signeMoisHT),
          detail: `HT, ${d.chiffreAffaires.devisSignesMois} devis`,
        },
        conversion: {
          valeur: `${d.devis.tauxConversion} %`,
          detail: `sur ${d.periodeJours} jours`,
        },
        factures: {
          valeur: `${d.facturesImpayees.nombre} facture(s)`,
          detail:
            d.facturesImpayees.enRetard.nombre > 0
              ? `${d.facturesImpayees.enRetard.nombre} en retard`
              : `${formatEuros(d.facturesImpayees.montantTTC)} TTC`,
          alerte: d.facturesImpayees.enRetard.nombre > 0,
        },
        chantiers: {
          valeur: String(d.chantiersEnRetard.nombre),
          alerte: d.chantiersEnRetard.nombre > 0,
        },
      }
    : null;
  const ouvrir = (cle: Indicateur) =>
    router.push({ pathname: "/admin/indicateurs/[cle]", params: { cle } });
  const instAVoir = inst ? inst.enRetard + inst.alerteLivraison + inst.pvAVerifier : 0;

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.contenu}
      refreshControl={<RefreshControl refreshing={vm.rafraichissement} onRefresh={vm.actualiser} />}
    >
      {vm.erreur ? <ErrorMessage message={vm.erreur} /> : null}
      {vm.chargement && !d ? <SqueletteAccueil /> : null}

      {aValider ? (
        <BandeauAFaire
          titre={`${aValider} élément(s) à valider`}
          detail={`${v?.signaturesPapier ?? 0} signature(s), ${v?.livraisons ?? 0} livraison(s), ${v?.depenses ?? 0} facture(s)`}
          onPress={() => router.push("/admin/validations" as Href)}
        />
      ) : null}

      {kpi && d ? (
        <>
          {/* Figures of the month under a dark rule, each one opens its detail */}
          <ChiffresDuJour
            chiffres={[
              {
                valeur: kpi.ca.valeur,
                libelle: `${INDICATEURS.ca} (${kpi.ca.detail})`,
                onPress: () => ouvrir("ca"),
              },
              {
                valeur: kpi.conversion.valeur,
                libelle: `${INDICATEURS.conversion}, ${kpi.conversion.detail}`,
                onPress: () => ouvrir("conversion"),
              },
            ]}
          />
          <View style={styles.espace}>
            <ChiffresDuJour
              chiffres={[
                {
                  valeur: d.facturesImpayees.nombre,
                  libelle: `à encaisser · ${kpi.factures.detail}`,
                  onPress: () => ouvrir("factures"),
                },
                {
                  valeur: d.chantiersEnRetard.nombre,
                  libelle: "chantiers en retard",
                  alerte: true,
                  onPress: () => ouvrir("chantiers"),
                },
              ]}
            />
          </View>

          <TitreSection titre="À suivre" />
          <Feuille>
            {!aValider ? (
              <LigneFeuille
                titre="Validations"
                detail="Rien à valider pour le moment"
                statut={colors.border.strong}
                onPress={() => router.push("/admin/validations" as Href)}
              />
            ) : null}
            {vm.avecInstallations ? (
              <LigneFeuille
                separateur={!aValider}
                titre="Installations déléguées"
                detail={
                  inst
                    ? `${inst.enRetard} en retard, ${inst.alerteLivraison} alerte(s) livraison, ${inst.pvAVerifier} PV à vérifier`
                    : "Suivi des poses confiées aux installateurs"
                }
                statut={instAVoir > 0 ? colors.ambre.DEFAULT : colors.brand[700]}
                badge={instAVoir > 0 ? <Puce texte="À voir" ton="afaire" /> : null}
                onPress={() => router.push("/installations" as Href)}
              />
            ) : null}
            <LigneFeuille
              separateur={!aValider || vm.avecInstallations}
              titre="SAV"
              detail={`${d.sav.ouverts} ticket(s) ouvert(s)`}
              statut={d.sav.urgents > 0 ? colors.status.error : colors.brand[700]}
              badge={
                d.sav.urgents > 0 ? (
                  <Puce texte={`${d.sav.urgents} urgent(s)`} ton="urgent" />
                ) : null
              }
              onPress={() => router.push("/(tabs)/sav" as Href)}
            />
            <LigneFeuille
              separateur
              titre={INDICATEURS.commandes}
              detail="En attente de livraison"
              statut={colors.brand[700]}
              valeur={String(d.commandesEnAttente)}
              onPress={() => ouvrir("commandes")}
            />
          </Feuille>

          <View style={styles.espace}>
            <Button
              label="Scanner un devis signé"
              variante="secondaire"
              onPress={() => router.push("/devis/scan-signe" as Href)}
            />
          </View>
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background.DEFAULT },
  contenu: { paddingHorizontal: spacing.md, paddingTop: 2, gap: 12, paddingBottom: spacing["3xl"] },
  espace: { marginTop: 4 },
  chargement: { marginTop: spacing.lg },
});
