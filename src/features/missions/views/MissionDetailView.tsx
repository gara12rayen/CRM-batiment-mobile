import { useState } from "react";
import { taille } from "@/core/theme/taille";
import { useRouter } from "expo-router";
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { libelleEtape, SIGNALEMENT_TYPES } from "@/features/installations/models/Installation";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { MotifModal } from "@/shared/components/MotifModal";
import { RetourMessage } from "@/shared/components/RetourMessage";
import { ChoixPhotos } from "@/shared/media/ChoixPhotos";
import { PhotoApi } from "@/shared/media/FichierApi";
import type { FichierLocal } from "@/shared/media/media.service";
import { confirmer } from "@/shared/utils/dialogues";
import { formatDate, formatUnite, fullName } from "@/shared/utils/format";
import { appeler, itineraire } from "@/shared/utils/liens";
import { LivraisonsCarte } from "../components/LivraisonsCarte";
import { PlanningCarte } from "../components/PlanningCarte";
import { SignalerModal } from "../components/SignalerModal";
import { actionsMission } from "../models/Mission";
import { useMissionDetailViewModel } from "../viewmodels/useMissionDetailViewModel";
import { IconeBouton } from "@/shared/ui/IconeBouton";

/** API limit: 10 photos per upload. */
const MAX_PHOTOS = 10;

/**
 * One mission of the installer, in the order of the work: answer → planning → deliveries →
 * photos of each step (the signed PV is handled by the office). Reports (reserve, delay, incident) at any time.
 */
export function MissionDetailView({ id }: { id: number }) {
  const router = useRouter();
  const vm = useMissionDetailViewModel(id);
  const [refus, setRefus] = useState(false);
  const [signaler, setSignaler] = useState(false);
  const [photos, setPhotos] = useState<FichierLocal[]>([]);

  if (vm.chargement)
    return <ActivityIndicator style={styles.chargement} color={colors.rubrique.chantier.fort} />;
  if (!vm.mission)
    return (
      <View style={styles.page}>{vm.erreur ? <ErrorMessage message={vm.erreur} /> : null}</View>
    );

  const m = vm.mission;
  const peut = actionsMission(m);
  const occupe = vm.enCours !== null;
  const photosEtape = m.photos.filter((p) => p.installationEtape === m.etape);
  const client = m.chantier.client;

  const envoyerPhotos = async () => {
    if (await vm.envoyerPhotos(m.etape, photos)) setPhotos([]);
  };

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.contenu}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={vm.rafraichissement} onRefresh={vm.actualiser} />}
    >
      <View style={styles.carte}>
        <View style={styles.ligne}>
          <Text style={styles.reference}>{m.reference}</Text>
          <Text style={styles.etape}>{libelleEtape(m.etape)}</Text>
        </View>
        <Text style={styles.titre}>{fullName(client)}</Text>
        {client.contactNom ? <Text style={styles.muted}>Contact : {client.contactNom}</Text> : null}
        <Text style={styles.texte}>{m.chantier.adresse}</Text>
        <View style={styles.liens}>
          <Pressable accessibilityRole="button" onPress={() => itineraire(m.chantier.adresse)}>
            <Text style={styles.lien}>Itinéraire</Text>
          </Pressable>
          {client.telephone ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => appeler(client.telephone as string)}
            >
              <Text style={styles.lien}>Appeler {client.telephone}</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      <RetourMessage retour={vm.retour} />

      {peut.repondre ? (
        <View style={styles.carte}>
          <Text style={styles.section}>Nouvelle mission</Text>
          <Text style={styles.texte}>Le bureau vous propose cette installation.</Text>
          <Text style={styles.muted}>
            {m.dateSouhaitee
              ? `Date souhaitée : ${formatDate(m.dateSouhaitee)}`
              : "Pas encore de date : vous la proposerez après avoir accepté."}
          </Text>
          {m.noteAttribution ? (
            <Text style={styles.muted}>Note du bureau : {m.noteAttribution}</Text>
          ) : null}
          <Pressable
            accessibilityRole="button"
            disabled={occupe}
            onPress={() => void vm.accepter()}
            style={[styles.bouton, styles.primaire, occupe && styles.attenue]}
          >
            <Text style={styles.primaireTexte}>
              {vm.enCours === "accepter" ? "…" : "Accepter la mission"}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={occupe}
            onPress={() => setRefus(true)}
            style={[styles.bouton, styles.danger, occupe && styles.attenue]}
          >
            <IconeBouton libelle="Refuser" texteStyle={styles.dangerTexte} />
            <Text style={styles.dangerTexte}>Refuser</Text>
          </Pressable>
        </View>
      ) : null}

      {!peut.repondre ? (
        <PlanningCarte
          mission={m}
          confirmable={peut.confirmerDate}
          proposable={peut.proposerDate}
          enCours={vm.enCours}
          onConfirmer={() => void vm.confirmerDate()}
          onProposer={vm.proposerDate}
        />
      ) : null}

      {!peut.repondre ? (
        <LivraisonsCarte livraisons={m.livraisons} alerte={m.alerteLivraison} />
      ) : null}

      {peut.photos ? (
        <View style={styles.carte}>
          <Text style={styles.section}>
            Photos « {libelleEtape(m.etape)} » ({photosEtape.length})
          </Text>
          {photosEtape.length ? (
            <View style={styles.photos}>
              {photosEtape.map((p) => (
                <PhotoApi key={p.id} fichier={p} taille={72} />
              ))}
            </View>
          ) : null}
          <ChoixPhotos photos={photos} onChange={setPhotos} max={MAX_PHOTOS} />
          {photos.length ? (
            <Pressable
              accessibilityRole="button"
              disabled={occupe}
              onPress={() => void envoyerPhotos()}
              style={[styles.bouton, styles.primaire, occupe && styles.attenue]}
            >
              <Text style={styles.primaireTexte}>
                {vm.enCours === "photos" ? "Envoi…" : `Envoyer ${photos.length} photo(s)`}
              </Text>
            </Pressable>
          ) : null}
          {peut.avancer ? (
            <>
              <Pressable
                accessibilityRole="button"
                disabled={occupe || !photosEtape.length}
                onPress={() =>
                  peut.avancer &&
                  confirmer({
                    titre: `Passer à « ${libelleEtape(peut.avancer)} » ?`,
                    message: `L’étape « ${libelleEtape(m.etape)} » sera terminée.`,
                    libelle: "Continuer",
                    onConfirmer: () => peut.avancer && void vm.avancer(peut.avancer),
                  })
                }
                style={[
                  styles.bouton,
                  styles.outline,
                  (occupe || !photosEtape.length) && styles.attenue,
                ]}
              >
                <Text style={styles.outlineTexte}>Passer à « {libelleEtape(peut.avancer)} »</Text>
              </Pressable>
              {!photosEtape.length ? (
                <Text style={styles.muted}>
                  Envoyez au moins une photo de cette étape avant de continuer.
                </Text>
              ) : null}
            </>
          ) : null}
        </View>
      ) : null}

      {peut.infoPv ? (
        <View style={styles.carte}>
          <Text style={styles.section}>PV de fin de travaux</Text>
          <Text style={styles.texte}>
            {m.pvAVerifier
              ? "PV envoyé : le bureau le vérifie."
              : m.etape === "FINITIONS"
                ? "Le PV signé est remis au bureau, qui termine l'installation."
                : "PV signé reçu : installation terminée."}
          </Text>
        </View>
      ) : null}

      {m.devis?.lignes.length ? (
        <View style={styles.carte}>
          <Text style={styles.section}>Travaux ({m.devis.reference})</Text>
          {m.devis.lignes.map((l) => (
            <Text key={l.id} style={styles.texte}>
              - {l.prestation?.nom ?? l.description} : {String(l.quantite).replace(".", ",")}{" "}
              {formatUnite(l.unite)}
            </Text>
          ))}
        </View>
      ) : null}

      {peut.signaler ? (
        <View style={styles.carte}>
          <Text style={styles.section}>Signalements ({m.signalements.length})</Text>
          {m.signalements.map((s) => (
            <View key={s.id} style={styles.signalement}>
              <Text style={styles.valeur}>
                {SIGNALEMENT_TYPES[s.type]} · {formatDate(s.createdAt)}
                {s.statut === "TRAITE" ? " · traité" : ""}
                {s.savTicket ? ` · SAV ${s.savTicket.reference}` : ""}
              </Text>
              <Text style={styles.texte}>{s.description}</Text>
            </View>
          ))}
          <Pressable
            accessibilityRole="button"
            disabled={occupe}
            onPress={() => setSignaler(true)}
            style={[styles.bouton, styles.outline, occupe && styles.attenue]}
          >
            <Text style={styles.outlineTexte}>Signaler une réserve, un retard ou un incident</Text>
          </Pressable>
        </View>
      ) : null}

      {m.evenements.length ? (
        <View style={styles.carte}>
          <Text style={styles.section}>Historique</Text>
          {m.evenements.map((e) => (
            <Text key={e.id} style={styles.histo}>
              {formatDate(e.createdAt)} · {e.message}
            </Text>
          ))}
        </View>
      ) : null}

      <MotifModal
        visible={refus}
        enCours={vm.enCours === "refuser"}
        titre="Refuser la mission"
        bouton="Refuser la mission"
        placeholder="Indisponible à ces dates, trop loin…"
        onFermer={() => setRefus(false)}
        onConfirmer={async (motif) => {
          if (await vm.refuser(motif)) {
            setRefus(false);
            router.back();
          }
        }}
      />
      <SignalerModal
        visible={signaler}
        enCours={vm.enCours === "signaler"}
        onFermer={() => setSignaler(false)}
        onEnvoyer={async (s) => {
          if (await vm.signaler(s)) setSignaler(false);
        }}
      />
    </ScrollView>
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
  reference: { color: colors.text.muted, fontWeight: "600" },
  etape: { color: colors.rubrique.chantier.fort, fontWeight: "700" },
  titre: { fontSize: taille.sousTitre, fontWeight: "700", color: colors.text.DEFAULT },
  section: { fontWeight: "700", color: colors.text.DEFAULT, marginBottom: spacing.xs },
  texte: { color: colors.text.DEFAULT },
  valeur: { color: colors.text.DEFAULT, fontWeight: "600" },
  muted: { color: colors.text.muted, fontSize: taille.petit },
  liens: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md, marginTop: spacing.xs },
  lien: { color: colors.rubrique.chantier.fort, fontWeight: "600" },
  photos: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  signalement: {
    borderLeftWidth: 3,
    borderLeftColor: colors.status.warning,
    paddingLeft: spacing.sm,
    gap: 2,
  },
  histo: { color: colors.text.DEFAULT, fontSize: taille.petit },
  bouton: {
    flexDirection: "row",
    gap: 8,
    minHeight: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    marginTop: spacing.xs,
  },
  primaire: { backgroundColor: colors.rubrique.chantier.fort },
  primaireTexte: { color: colors.white, fontWeight: "700" },
  outline: { borderWidth: 1, borderColor: colors.border.DEFAULT },
  outlineTexte: { color: colors.rubrique.chantier.fort, fontWeight: "700", textAlign: "center" },
  danger: { borderWidth: 1, borderColor: colors.status.errorSoft },
  dangerTexte: { color: colors.status.error, fontWeight: "700" },
  attenue: { opacity: 0.5 },
});
