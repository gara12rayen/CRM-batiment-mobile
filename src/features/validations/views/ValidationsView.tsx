import { useState, type ReactNode } from "react";
import { EtatVide } from "@/shared/ui/EtatVide";
import { taille } from "@/core/theme/taille";
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { getErrorMessage } from "@/core/api/api-client";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { ouvrirPdfDevis } from "@/features/devis/services/devisPdf.service";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { RetourMessage } from "@/shared/components/RetourMessage";
import { MotifModal } from "@/shared/components/MotifModal";
import { ouvrirFichier, PhotoApi } from "@/shared/media/FichierApi";
import { confirmer, informer } from "@/shared/utils/dialogues";
import { formatDate, formatEuros, fullName } from "@/shared/utils/format";
import {
  CHAMPS_LIBELLES,
  ECART_LIBELLES,
  type DepenseAValider,
  type DevisPapier,
  type OngletValidation,
  type ReceptionAVerifier,
} from "../models/Validation";
import { useValidationsViewModel, type EtatPreuve } from "../viewmodels/useValidationsViewModel";
import { IconeBouton } from "@/shared/ui/IconeBouton";

type FichierInfo = { id: number; nom: string; mime: string };

/** Validations of the office: paper signatures (ADMIN), deliveries with gaps, supplier invoices. */
export function ValidationsView({ avecSignatures }: { avecSignatures: boolean }) {
  const vm = useValidationsViewModel(avecSignatures);
  const c = vm.compteurs;

  const onglets: { cle: OngletValidation; label: string; nombre: number | null | undefined }[] = [
    ...(avecSignatures
      ? [{ cle: "signatures" as const, label: "Signatures", nombre: c?.signaturesPapier }]
      : []),
    { cle: "livraisons", label: "Livraisons", nombre: c?.livraisons },
    { cle: "factures", label: "Factures", nombre: c?.depenses },
  ];

  const occupe = vm.enCours !== null;
  const valider = (o: OngletValidation, id: number, titre: string, message: string) =>
    confirmer({ titre, message, libelle: "Valider", onConfirmer: () => void vm.valider(o, id) });

  const actions = (
    o: OngletValidation,
    id: number,
    titre: string,
    message: string,
    refuser: string,
  ) => (
    <View style={styles.actions}>
      <Pressable
        accessibilityRole="button"
        disabled={occupe}
        onPress={() => valider(o, id, titre, message)}
        style={[styles.bouton, styles.primaire, occupe && styles.attenue]}
      >
        <Text style={styles.primaireTexte}>{vm.enCours === `v-${id}` ? "…" : "Valider"}</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        disabled={occupe}
        onPress={() => vm.ouvrirRefus({ onglet: o, id, titre: refuser })}
        style={[styles.bouton, styles.danger, occupe && styles.attenue]}
      >
        <IconeBouton libelle="Refuser" texteStyle={styles.dangerTexte} />
        <Text style={styles.dangerTexte}>Refuser</Text>
      </Pressable>
    </View>
  );

  const carteSignature = (d: DevisPapier) => (
    <CarteSignature
      devis={d}
      preuve={vm.preuves[d.id]}
      onVoirPreuve={() => void vm.chargerPreuve(d.id)}
      actions={actions(
        "signatures",
        d.id,
        "Valider la signature ?",
        `${d.reference} passe en « Signé » : chantier, acompte et commandes sont créés.`,
        `Refuser la signature de ${d.reference}`,
      )}
    />
  );

  const carteLivraison = (r: ReceptionAVerifier) => (
    <View style={styles.carte}>
      <Text style={styles.titre}>
        {r.commandeFournisseur.reference} · {r.commandeFournisseur.fournisseur.nom}
      </Text>
      <Text style={styles.muted}>
        Reçue le {formatDate(r.dateReception)}
        {r.user ? ` par ${fullName(r.user)}` : ""}
        {r.commandeFournisseur.chantier ? ` · ${r.commandeFournisseur.chantier.reference}` : ""}
      </Text>
      {r.ecarts.map((e) => (
        <Text key={e.id} style={styles.ecart}>
          {ECART_LIBELLES[e.type]} : {e.libelle}
          {e.quantite !== null ? ` (${e.quantite})` : ""}
          {e.commentaire ? ` — ${e.commentaire}` : ""}
        </Text>
      ))}
      {r.notes ? <Text style={styles.valeur}>{r.notes}</Text> : null}
      <Fichiers fichiers={r.fichiers} />
      {actions(
        "livraisons",
        r.id,
        "Accepter la livraison ?",
        "La livraison et ses écarts sont acceptés.",
        `Refuser la livraison ${r.commandeFournisseur.reference}`,
      )}
    </View>
  );

  const carteFacture = (f: DepenseAValider) => {
    const douteux = new Set(f.champsDouteux);
    const champ = (cle: string, label: string, valeur: string) => (
      <Text style={[styles.valeur, douteux.has(cle) && styles.douteux]}>
        {label} : {valeur}
      </Text>
    );
    return (
      <View style={styles.carte}>
        <Text style={styles.titre}>
          {f.fournisseurNom} · n° {f.numeroFacture}
        </Text>
        <Text style={styles.muted}>
          {f.reference}
          {f.createur ? ` · envoyée par ${fullName(f.createur)}` : ""}
          {f.chantier ? ` · ${f.chantier.reference}` : ""}
          {f.commandeFournisseur ? ` · commande ${f.commandeFournisseur.reference}` : ""}
        </Text>
        {champ("dateFacture", "Date", formatDate(f.dateFacture))}
        {champ("montantHT", "HT", formatEuros(f.montantHT))}
        {champ("montantTVA", "TVA", formatEuros(f.montantTVA))}
        {champ("montantTTC", "TTC", formatEuros(f.montantTTC))}
        {f.champsDouteux.length ? (
          <Text style={styles.alerte}>
            À vérifier (lecture IA incertaine) :{" "}
            {f.champsDouteux.map((k) => CHAMPS_LIBELLES[k] ?? k).join(", ")}
          </Text>
        ) : null}
        <Fichiers fichiers={f.fichiers} />
        {actions(
          "factures",
          f.id,
          "Valider la facture ?",
          `${f.fournisseurNom} n° ${f.numeroFacture} : ${formatEuros(f.montantTTC)} TTC.`,
          `Refuser la facture ${f.numeroFacture}`,
        )}
      </View>
    );
  };

  const donnees: (DevisPapier | ReceptionAVerifier | DepenseAValider)[] =
    vm.onglet === "signatures"
      ? vm.signatures
      : vm.onglet === "livraisons"
        ? vm.livraisons
        : vm.factures;

  return (
    <View style={styles.page}>
      <View style={styles.onglets} accessibilityRole="tablist">
        {onglets.map((o) => (
          <Pressable
            key={o.cle}
            accessibilityRole="tab"
            accessibilityState={{ selected: vm.onglet === o.cle }}
            onPress={() => vm.choisirOnglet(o.cle)}
            style={[styles.onglet, vm.onglet === o.cle && styles.ongletActif]}
          >
            <Text style={[styles.ongletTexte, vm.onglet === o.cle && styles.ongletTexteActif]}>
              {o.label}
              {o.nombre ? ` (${o.nombre})` : ""}
            </Text>
          </Pressable>
        ))}
      </View>
      <FlatList
        data={donnees}
        keyExtractor={(x) => `${vm.onglet}-${x.id}`}
        contentContainerStyle={styles.liste}
        refreshControl={
          <RefreshControl refreshing={vm.rafraichissement} onRefresh={vm.actualiser} />
        }
        ListHeaderComponent={
          <View style={styles.entete}>
            <RetourMessage retour={vm.retour} />
            {vm.erreur ? <ErrorMessage message={vm.erreur} /> : null}
            {vm.chargement ? (
              <ActivityIndicator color={colors.brand[700]} style={styles.chargement} />
            ) : null}
          </View>
        }
        ListEmptyComponent={
          !vm.chargement && !vm.erreur ? (
            <EtatVide
              icone="checkmark-done"
              titre="Rien à valider"
              texte="Tout est à jour. Les nouvelles demandes arriveront ici."
            />
          ) : null
        }
        renderItem={({ item }) =>
          vm.onglet === "signatures"
            ? carteSignature(item as DevisPapier)
            : vm.onglet === "livraisons"
              ? carteLivraison(item as ReceptionAVerifier)
              : carteFacture(item as DepenseAValider)
        }
      />
      <MotifModal
        visible={vm.refus !== null}
        enCours={vm.enCours?.startsWith("r-") ?? false}
        titre={vm.refus?.titre ?? ""}
        bouton="Refuser"
        placeholder="Ex. page 2 non signée, quantités fausses…"
        onFermer={vm.fermerRefus}
        onConfirmer={(m) => void vm.confirmerRefus(m)}
      />
    </View>
  );
}

/** Photos as thumbnails; other files (PDF) as a button. */
function Fichiers({ fichiers }: { fichiers: FichierInfo[] }) {
  if (!fichiers.length) return null;
  return (
    <View style={styles.fichiers}>
      {fichiers.map((f) =>
        f.mime.startsWith("image/") ? (
          <PhotoApi key={f.id} fichier={f} taille={72} />
        ) : (
          <Pressable
            key={f.id}
            accessibilityRole="button"
            onPress={() => ouvrirFichier(f)}
            style={styles.fichier}
          >
            <Text style={styles.lien}>{f.nom}</Text>
          </Pressable>
        ),
      )}
    </View>
  );
}

function CarteSignature({
  devis: d,
  preuve,
  onVoirPreuve,
  actions,
}: {
  devis: DevisPapier;
  preuve: EtatPreuve | undefined;
  onVoirPreuve: () => void;
  actions: ReactNode;
}) {
  const [pdfEnCours, setPdfEnCours] = useState(false);
  const fichier = preuve && typeof preuve === "object" ? preuve.signaturePapierFichier : null;
  return (
    <View style={styles.carte}>
      <Text style={styles.titre}>
        {d.reference} – v{d.versionCourante}
      </Text>
      <Text style={styles.muted}>
        {fullName(d.client)} · {formatEuros(d.totalTTC)} TTC · déposé le{" "}
        {formatDate(d.signaturePapierLe)}
      </Text>
      <View style={styles.liens}>
        <Pressable
          accessibilityRole="button"
          disabled={pdfEnCours}
          onPress={() => {
            setPdfEnCours(true);
            ouvrirPdfDevis(d.id, d.reference)
              .catch((e) => informer("Devis", getErrorMessage(e, "Impossible d’ouvrir le devis.")))
              .finally(() => setPdfEnCours(false));
          }}
        >
          <Text style={styles.lien}>{pdfEnCours ? "Ouverture…" : "Voir le devis (PDF)"}</Text>
        </Pressable>
        {fichier ? (
          <Pressable accessibilityRole="button" onPress={() => ouvrirFichier(fichier)}>
            <Text style={styles.lien}>Voir le scan signé</Text>
          </Pressable>
        ) : (
          <Pressable accessibilityRole="button" onPress={onVoirPreuve}>
            <Text style={styles.lien}>
              {preuve === "chargement" ? "Chargement…" : "Afficher la preuve du scan"}
            </Text>
          </Pressable>
        )}
      </View>
      {preuve === "erreur" ? (
        <Text style={styles.alerte}>Preuve indisponible, réessayez.</Text>
      ) : null}
      {preuve && typeof preuve === "object" ? (
        <View style={styles.preuve}>
          {fichier ? (
            <>
              <Text style={styles.muted}>
                Scan du {formatDate(fichier.createdAt)}
                {preuve.signaturePapierPar ? ` par ${fullName(preuve.signaturePapierPar)}` : ""}
              </Text>
              {fichier.latitude !== null && fichier.longitude !== null ? (
                <Text style={styles.muted}>
                  Lieu : {fichier.latitude.toFixed(5)}, {fichier.longitude.toFixed(5)}
                </Text>
              ) : null}
              {fichier.sha256 ? (
                <Text style={styles.muted}>Empreinte : {fichier.sha256.slice(0, 16)}…</Text>
              ) : null}
            </>
          ) : (
            <Text style={styles.alerte}>Aucun scan trouvé pour ce devis.</Text>
          )}
        </View>
      ) : null}
      {actions}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background.DEFAULT },
  onglets: {
    flexDirection: "row",
    backgroundColor: colors.surface.DEFAULT,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.DEFAULT,
  },
  onglet: {
    flex: 1,
    paddingVertical: spacing.md,
    alignItems: "center",
    borderBottomWidth: 3,
    borderBottomColor: "transparent",
  },
  ongletActif: { borderBottomColor: colors.brand[700] },
  ongletTexte: { color: colors.text.muted, fontWeight: "600" },
  ongletTexteActif: { color: colors.brand[700] },
  liste: { padding: spacing.md, gap: spacing.sm, paddingBottom: spacing["3xl"] },
  entete: { gap: spacing.sm },
  chargement: { marginTop: spacing.lg },
  vide: { color: colors.text.muted, textAlign: "center", paddingVertical: spacing.xl },
  carte: {
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    padding: spacing.md,
    gap: spacing.xs,
  },
  titre: { fontWeight: "700", color: colors.text.DEFAULT },
  valeur: { color: colors.text.DEFAULT },
  douteux: { backgroundColor: colors.ambre.doux, color: colors.ambre.texte, fontWeight: "700" },
  muted: { color: colors.text.muted, fontSize: taille.legende },
  alerte: { color: colors.status.warning, fontWeight: "600", fontSize: taille.petit },
  ecart: { color: colors.text.DEFAULT, fontSize: taille.petit },
  liens: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md, marginTop: spacing.xs },
  lien: { color: colors.brand[700], fontWeight: "600" },
  preuve: { backgroundColor: colors.surface.muted, borderRadius: 8, padding: spacing.sm, gap: 2 },
  fichiers: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginTop: spacing.xs },
  fichier: { paddingVertical: 4 },
  actions: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.sm },
  bouton: {
    flexDirection: "row",
    gap: 8,
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  primaire: { backgroundColor: colors.brand[700] },
  primaireTexte: { color: colors.white, fontWeight: "700" },
  danger: {
    borderWidth: 1,
    borderColor: colors.status.errorBord,
    backgroundColor: colors.surface.DEFAULT,
  },
  dangerTexte: { color: colors.status.error, fontWeight: "700" },
  attenue: { opacity: 0.5 },
});
