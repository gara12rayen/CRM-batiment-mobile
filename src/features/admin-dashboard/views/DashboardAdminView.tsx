import { useRouter, type Href } from "expo-router";
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet } from "react-native";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { Button } from "@/shared/components/Button";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { BandeauAFaire } from "@/shared/ui/BandeauAFaire";
import { Carte, Grille, LigneCarte, TuileChiffre } from "@/shared/ui/Carte";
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
      {vm.chargement ? (
        <ActivityIndicator color={colors.brand[700]} style={styles.chargement} />
      ) : null}

      {aValider ? (
        <BandeauAFaire
          titre={`${aValider} élément(s) à valider`}
          detail={`${v?.signaturesPapier ?? 0} signature(s), ${v?.livraisons ?? 0} livraison(s), ${v?.depenses ?? 0} facture(s)`}
          onPress={() => router.push("/admin/validations" as Href)}
        />
      ) : null}

      {kpi && d ? (
        <>
          <Grille>
            <TuileChiffre
              libelle={INDICATEURS.ca}
              teinte="vert"
              {...kpi.ca}
              onPress={() => ouvrir("ca")}
            />
            <TuileChiffre
              libelle={INDICATEURS.conversion}
              teinte="bleu"
              {...kpi.conversion}
              onPress={() => ouvrir("conversion")}
            />
            <TuileChiffre
              libelle="À encaisser"
              teinte="ambre"
              {...kpi.factures}
              onPress={() => ouvrir("factures")}
            />
            <TuileChiffre
              libelle={INDICATEURS.chantiers}
              teinte={kpi.chantiers.alerte ? "rouge" : "vert"}
              {...kpi.chantiers}
              onPress={() => ouvrir("chantiers")}
            />
          </Grille>

          <Carte>
            {!aValider ? (
              <LigneCarte
                titre="Validations"
                detail="Rien à valider pour le moment"
                onPress={() => router.push("/admin/validations" as Href)}
              />
            ) : null}
            {vm.avecInstallations ? (
              <LigneCarte
                separateur={!aValider}
                titre="Installations déléguées"
                detail={
                  inst
                    ? `${inst.enRetard} en retard, ${inst.alerteLivraison} alerte(s) livraison, ${inst.pvAVerifier} PV à vérifier`
                    : "Suivi des poses confiées aux installateurs"
                }
                puce={instAVoir > 0 ? "À voir" : undefined}
                ton="afaire"
                onPress={() => router.push("/installations" as Href)}
              />
            ) : null}
            <LigneCarte
              separateur={!aValider || vm.avecInstallations}
              titre="SAV"
              detail={`${d.sav.ouverts} ticket(s) ouvert(s)`}
              puce={d.sav.urgents > 0 ? `${d.sav.urgents} urgent(s)` : undefined}
              ton="urgent"
              onPress={() => router.push("/(tabs)/sav" as Href)}
            />
            <LigneCarte
              separateur
              titre={INDICATEURS.commandes}
              detail="En attente de livraison"
              puce={String(d.commandesEnAttente)}
              onPress={() => ouvrir("commandes")}
            />
          </Carte>

          <Button
            label="Scanner un devis signé"
            variante="secondaire"
            onPress={() => router.push("/devis/scan-signe" as Href)}
          />
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background.DEFAULT },
  contenu: { padding: spacing.md, gap: 12, paddingBottom: spacing["3xl"] },
  chargement: { marginTop: spacing.lg },
});
