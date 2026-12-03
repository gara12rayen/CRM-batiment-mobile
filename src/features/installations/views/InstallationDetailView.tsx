import { useState } from "react";
import { taille } from "@/core/theme/taille";
import { useRouter } from "expo-router";
import { ActivityIndicator, ScrollView, StyleSheet, View } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { RetourMessage } from "@/shared/components/RetourMessage";
import { MotifModal } from "@/shared/components/MotifModal";
import { ouvrirFichier, PhotoApi } from "@/shared/media/FichierApi";
import { confirmer } from "@/shared/utils/dialogues";
import { formatDate, fullName } from "@/shared/utils/format";
import { appeler, itineraire } from "@/shared/utils/liens";
import { AttribuerModal } from "../components/AttribuerModal";
import {
  actionsInstallation,
  ETAPES,
  indexEtape,
  libelleEtape,
  SIGNALEMENT_TYPES,
} from "../models/Installation";
import type { ActionSimple } from "../services/installations.service";
import { useInstallationDetailViewModel } from "../viewmodels/useInstallationDetailViewModel";

/** One delegated installation: steps, chronology, deliveries, reports, PV and office actions. */
export function InstallationDetailView({ id }: { id: number }) {
  const router = useRouter();
  const vm = useInstallationDetailViewModel(id);
  const [attribuerOuvert, setAttribuerOuvert] = useState(false);
  const [rejetOuvert, setRejetOuvert] = useState(false);

  if (vm.chargement)
    return <ActivityIndicator style={styles.chargement} color={colors.rubrique.chantier.fort} />;
  if (!vm.installation)
    return (
      <View style={styles.page}>{vm.erreur ? <ErrorMessage message={vm.erreur} /> : null}</View>
    );

  const i = vm.installation;
  const a = actionsInstallation(i);
  const etapeIndex = indexEtape(i.etape);
  const occupe = vm.enCours !== null;

  const simple = (action: ActionSimple, label: string, succes: string, message: string) =>
    confirmer({
      titre: `${label} ?`,
      message,
      libelle: label,
      onConfirmer: () => void vm.action(action, succes),
    });

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.contenu}>
      <View style={styles.carte}>
        <Text style={styles.reference}>{i.reference}</Text>
        <Text style={styles.titre}>{fullName(i.chantier.client)}</Text>
        <Text style={styles.muted}>
          Chantier {i.chantier.reference} · {i.chantier.adresse}
        </Text>
        <View style={styles.liens}>
          {i.chantier.client.telephone ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => appeler(i.chantier.client.telephone as string)}
            >
              <Text style={styles.lien}>Appeler le client</Text>
            </Pressable>
          ) : null}
          <Pressable accessibilityRole="button" onPress={() => itineraire(i.chantier.adresse)}>
            <Text style={styles.lien}>Itinéraire</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              router.push({ pathname: "/chantiers/[id]", params: { id: String(i.chantier.id) } })
            }
          >
            <Text style={styles.lien}>Fiche chantier</Text>
          </Pressable>
        </View>
        {i.enRetard ? (
          <Text style={styles.alerte}>En retard : la date de pose confirmée est passée.</Text>
        ) : null}
        {i.alerteLivraison ? (
          <Text style={styles.alerte}>Une livraison du chantier retarde la pose.</Text>
        ) : null}
      </View>

      <RetourMessage retour={vm.retour} />

      <View style={styles.carte}>
        <Text style={styles.section}>Étapes</Text>
        {ETAPES.map((e, n) => (
          <View key={e.cle} style={styles.etape}>
            <View
              style={[
                styles.point,
                n < etapeIndex && styles.pointFait,
                n === etapeIndex && styles.pointActuel,
              ]}
            />
            <Text style={[styles.etapeTexte, n === etapeIndex && styles.etapeActuelle]}>
              {e.label}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.carte}>
        <Text style={styles.section}>Installateur et dates</Text>
        <Text style={styles.valeur}>
          {i.sousTraitant ? i.sousTraitant.nom : "Aucun installateur attribué"}
        </Text>
        {i.sousTraitant?.telephone ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => appeler(i.sousTraitant?.telephone as string)}
          >
            <Text style={styles.lien}>Appeler l’installateur</Text>
          </Pressable>
        ) : null}
        {i.noteAttribution ? <Text style={styles.muted}>Note : {i.noteAttribution}</Text> : null}
        <Text style={styles.muted}>Souhaitée : {formatDate(i.dateSouhaitee)}</Text>
        {i.dateProposee ? (
          <Text style={styles.muted}>
            Proposée par l’installateur : {formatDate(i.dateProposee)}
          </Text>
        ) : null}
        <Text style={styles.muted}>Confirmée : {formatDate(i.dateConfirmee)}</Text>
      </View>

      <View style={styles.actions}>
        {a.attribuer ? (
          <Bouton
            label={i.sousTraitant ? "Changer d’installateur" : "Attribuer un installateur"}
            disabled={occupe}
            onPress={() => {
              setAttribuerOuvert(true);
              void vm.chargerInstallateurs();
            }}
          />
        ) : null}
        {a.accepterDate ? (
          <Bouton
            label={`Accepter le ${formatDate(i.dateProposee)}`}
            disabled={occupe}
            onPress={() =>
              simple(
                "dates/accepter",
                "Accepter la date",
                "Date de pose confirmée.",
                `Pose le ${formatDate(i.dateProposee)}.`,
              )
            }
          />
        ) : null}
        {a.relancer ? (
          <Bouton
            label="Relancer l’installateur"
            secondaire
            disabled={occupe}
            onPress={() =>
              simple(
                "relancer",
                "Relancer",
                "Relance envoyée.",
                "L’installateur reçoit une notification.",
              )
            }
          />
        ) : null}
        {a.verifierPv ? (
          <>
            <Bouton
              label="Valider le PV"
              disabled={occupe}
              onPress={() =>
                simple(
                  "pv/valider",
                  "Valider le PV",
                  "PV validé : installation terminée.",
                  "Le PV reçu sans QR lisible est conforme.",
                )
              }
            />
            <Bouton
              label="Refuser le PV"
              danger
              disabled={occupe}
              onPress={() => setRejetOuvert(true)}
            />
          </>
        ) : null}
        {a.cloturer ? (
          <Bouton
            label="Clôturer l’installation"
            disabled={occupe}
            onPress={() =>
              simple(
                "cloturer",
                "Clôturer",
                "Installation clôturée.",
                "Le PV est signé ; plus aucune action ensuite.",
              )
            }
          />
        ) : null}
      </View>

      {i.pvFichier || i.photos.length ? (
        <View style={styles.carte}>
          <Text style={styles.section}>PV et photos</Text>
          {i.pvFichier ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => i.pvFichier && ouvrirFichier(i.pvFichier)}
            >
              <Text style={styles.lien}>Ouvrir le PV reçu ({i.pvFichier.nom})</Text>
            </Pressable>
          ) : null}
          <View style={styles.photos}>
            {i.photos.map((p) => (
              <View key={p.id} style={styles.photo}>
                <PhotoApi fichier={p} taille={88} />
                {p.installationEtape ? (
                  <Text style={styles.legende}>{libelleEtape(p.installationEtape)}</Text>
                ) : null}
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {i.livraisons.length ? (
        <View style={styles.carte}>
          <Text style={styles.section}>Livraisons du chantier</Text>
          {i.livraisons.map((l) => (
            <Text key={l.id} style={styles.valeur}>
              {l.reference} · {l.fournisseur.nom} · prévue le {formatDate(l.dateLivraisonPrevue)}
            </Text>
          ))}
        </View>
      ) : null}

      {i.signalements.length ? (
        <View style={styles.carte}>
          <Text style={styles.section}>Signalements</Text>
          {i.signalements.map((s) => (
            <View key={s.id} style={styles.signalement}>
              <Text style={styles.valeur}>
                {SIGNALEMENT_TYPES[s.type]} · {formatDate(s.createdAt)} ·{" "}
                {s.statut === "OUVERT" ? "ouvert" : "traité"}
              </Text>
              <Text style={styles.muted}>{s.description}</Text>
              {s.savTicket ? (
                <Pressable accessibilityRole="button" onPress={() => router.push("/(tabs)/sav")}>
                  <Text style={styles.lien}>Ticket SAV {s.savTicket.reference}</Text>
                </Pressable>
              ) : null}
              {s.statut === "OUVERT" ? (
                <View style={styles.liens}>
                  <Pressable
                    accessibilityRole="button"
                    disabled={occupe}
                    onPress={() => void vm.traiterSignalement(s.id)}
                  >
                    <Text style={styles.lien}>Marquer traité</Text>
                  </Pressable>
                  {!s.savTicket ? (
                    <Pressable
                      accessibilityRole="button"
                      disabled={occupe}
                      onPress={() => void vm.signalementEnSav(s.id)}
                    >
                      <Text style={styles.lien}>Créer un ticket SAV</Text>
                    </Pressable>
                  ) : null}
                </View>
              ) : null}
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.carte}>
        <Text style={styles.section}>Chronologie</Text>
        {i.evenements.map((e) => (
          <Text key={e.id} style={styles.histo}>
            {formatDate(e.createdAt)} · {e.message}
            {e.user ? ` (${fullName(e.user)})` : ""}
          </Text>
        ))}
      </View>

      <AttribuerModal
        visible={attribuerOuvert}
        enCours={vm.enCours === "attribuer"}
        installateurs={vm.installateurs}
        onFermer={() => setAttribuerOuvert(false)}
        onConfirmer={async (corps) => {
          if (await vm.attribuer(corps)) setAttribuerOuvert(false);
        }}
      />
      <MotifModal
        visible={rejetOuvert}
        enCours={vm.enCours === "pv/rejeter"}
        titre="Refuser le PV"
        bouton="Refuser le PV"
        placeholder="Ex. signature du client absente"
        onFermer={() => setRejetOuvert(false)}
        onConfirmer={async (motif) => {
          if (await vm.rejeterPv(motif)) setRejetOuvert(false);
        }}
      />
    </ScrollView>
  );
}

function Bouton({
  label,
  onPress,
  disabled,
  secondaire,
  danger,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  secondaire?: boolean;
  danger?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.bouton,
        danger ? styles.boutonDanger : secondaire ? styles.boutonSecondaire : styles.boutonPrimaire,
        disabled && styles.attenue,
      ]}
    >
      <Text
        style={
          danger ? styles.dangerTexte : secondaire ? styles.secondaireTexte : styles.primaireTexte
        }
      >
        {label}
      </Text>
    </Pressable>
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
  reference: { color: colors.text.muted, fontWeight: "600" },
  titre: { fontSize: taille.sousTitre, fontWeight: "700", color: colors.text.DEFAULT },
  section: { fontWeight: "700", color: colors.text.DEFAULT, marginBottom: spacing.xs },
  valeur: { color: colors.text.DEFAULT },
  muted: { color: colors.text.muted, fontSize: taille.legende },
  liens: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md, marginTop: spacing.xs },
  lien: { color: colors.rubrique.chantier.fort, fontWeight: "600" },
  alerte: { color: colors.status.error, fontWeight: "700", marginTop: spacing.xs },
  etape: { flexDirection: "row", alignItems: "center", gap: spacing.sm, paddingVertical: 2 },
  point: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.border.DEFAULT },
  pointFait: { backgroundColor: colors.status.success },
  pointActuel: {
    backgroundColor: colors.rubrique.chantier.fort,
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  etapeTexte: { color: colors.text.muted },
  etapeActuelle: { color: colors.text.DEFAULT, fontWeight: "700" },
  actions: { gap: spacing.sm },
  bouton: {
    minHeight: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md,
  },
  boutonPrimaire: { backgroundColor: colors.rubrique.chantier.fort },
  primaireTexte: { color: colors.white, fontWeight: "700" },
  boutonSecondaire: {
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    backgroundColor: colors.surface.DEFAULT,
  },
  secondaireTexte: { color: colors.rubrique.chantier.fort, fontWeight: "700" },
  boutonDanger: { borderWidth: 1, borderColor: colors.status.errorBord, backgroundColor: colors.surface.DEFAULT },
  dangerTexte: { color: colors.status.error, fontWeight: "700" },
  attenue: { opacity: 0.5 },
  photos: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  photo: { alignItems: "center", gap: 2 },
  legende: { color: colors.text.muted, fontSize: taille.legende },
  signalement: {
    borderLeftWidth: 3,
    borderLeftColor: colors.status.warning,
    paddingLeft: spacing.sm,
    gap: 2,
    marginTop: spacing.xs,
  },
  histo: { color: colors.text.DEFAULT, fontSize: taille.petit },
});
