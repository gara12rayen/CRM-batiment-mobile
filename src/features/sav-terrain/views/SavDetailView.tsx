import { useState } from "react";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { useAccess } from "@/features/access/AccessProvider";
import { permissions } from "@/features/auth/utils/permissions";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { RetourMessage } from "@/shared/components/RetourMessage";
import { PhotoApi } from "@/shared/media/FichierApi";
import { confirmer } from "@/shared/utils/dialogues";
import { formatDate, fullName } from "@/shared/utils/format";
import { appeler } from "@/shared/utils/liens";
import {
  actionsSav,
  SAV_CATEGORIES,
  SAV_PRIORITE_STYLE,
  SAV_PRIORITES,
  SAV_STATUTS,
  type SavAction,
} from "../models/Sav";
import { useSavDetailViewModel } from "../viewmodels/useSavDetailViewModel";

const MAX_NOTE = 5000;

/** SAV ticket: status, priority, notes (internal or reply to the client), history. */
export function SavDetailView({ id }: { id: number }) {
  const router = useRouter();
  const { user } = useAccess();
  const vm = useSavDetailViewModel(id);
  const [note, setNote] = useState("");
  const [visibleClient, setVisibleClient] = useState(false);
  const gerer = !!user && permissions.canManageSav(user.role);

  if (vm.chargement)
    return <ActivityIndicator style={styles.chargement} color={colors.brand[700]} />;
  if (!vm.ticket)
    return (
      <View style={styles.page}>{vm.erreur ? <ErrorMessage message={vm.erreur} /> : null}</View>
    );

  const t = vm.ticket;
  const statut = SAV_STATUTS[t.statut];
  const prio = SAV_PRIORITE_STYLE[t.priorite];
  const categorie = SAV_CATEGORIES.find((c) => c.value === t.categorie)?.label;
  const ferme = t.statut === "CLOTURE";

  const lancer = (action: SavAction, label: string) =>
    confirmer({
      titre: `${label} ?`,
      message: `Ticket ${t.reference} : « ${t.titre} ».`,
      libelle: label,
      danger: action === "cloturer",
      onConfirmer: () => void vm.changerStatut(action, label),
    });

  const envoyerNote = async () => {
    if (await vm.ajouterNote(note.trim(), visibleClient)) {
      setNote("");
      setVisibleClient(false);
    }
  };

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.contenu}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.carte}>
        <View style={styles.ligne}>
          <Text style={styles.reference}>{t.reference}</Text>
          <Text style={[styles.badge, { color: statut.couleur, backgroundColor: statut.fond }]}>
            {statut.label}
          </Text>
        </View>
        <Text style={styles.titre}>{t.titre}</Text>
        <Text style={styles.muted}>
          Ouvert le {formatDate(t.createdAt)}
          {t.origine === "ESPACE_CLIENT"
            ? " par le client (espace en ligne)"
            : t.createur
              ? ` par ${fullName(t.createur)}`
              : ""}
          {categorie ? ` · ${categorie}` : ""}
        </Text>
        <Text style={styles.description}>{t.description}</Text>
      </View>

      <RetourMessage retour={vm.retour} />

      <View style={styles.carte}>
        <Text style={styles.section}>Client et chantier</Text>
        <Text style={styles.valeur}>{fullName(t.client)}</Text>
        {t.client.telephone ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => appeler(t.client.telephone as string)}
            style={styles.lien}
          >
            <Text style={styles.lienTexte}>Appeler {t.client.telephone}</Text>
          </Pressable>
        ) : null}
        {t.chantier ? (
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              router.push({ pathname: "/chantiers/[id]", params: { id: String(t.chantier?.id) } })
            }
            style={styles.lien}
          >
            <Text style={styles.lienTexte}>Chantier {t.chantier.reference}</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.carte}>
        <Text style={styles.section}>Priorité</Text>
        <View style={styles.puces}>
          {SAV_PRIORITES.map((p) => {
            const actif = p.value === t.priorite;
            return (
              <Pressable
                key={p.value}
                accessibilityRole="button"
                accessibilityState={{ selected: actif, disabled: !gerer || ferme }}
                disabled={!gerer || ferme || actif || vm.enCours !== null}
                onPress={() => void vm.changerPriorite(p.value)}
                style={[
                  styles.puce,
                  actif && { backgroundColor: prio.fond, borderColor: prio.couleur },
                ]}
              >
                <Text style={[styles.puceTexte, actif && { color: prio.couleur }]}>{p.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {gerer && !ferme ? (
        <View style={styles.actions}>
          {actionsSav(t.statut).map((a) => (
            <Pressable
              key={a.action}
              accessibilityRole="button"
              disabled={vm.enCours !== null}
              onPress={() => lancer(a.action, a.label)}
              style={[
                styles.bouton,
                a.action === "cloturer" ? styles.boutonDanger : styles.boutonPrimaire,
                vm.enCours !== null && styles.attenue,
              ]}
            >
              <Text
                style={
                  a.action === "cloturer" ? styles.boutonDangerTexte : styles.boutonPrimaireTexte
                }
              >
                {vm.enCours === a.action ? "…" : a.label}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      {t.photos.length ? (
        <View style={styles.carte}>
          <Text style={styles.section}>Photos ({t.photos.length})</Text>
          <View style={styles.photos}>
            {t.photos.map((p) => (
              <PhotoApi key={p.id} fichier={p} taille={88} />
            ))}
          </View>
        </View>
      ) : null}

      <View style={styles.carte}>
        <Text style={styles.section}>Notes ({t.notes.length})</Text>
        {t.notes.length === 0 ? <Text style={styles.muted}>Aucune note.</Text> : null}
        {t.notes.map((n) => (
          <View key={n.id} style={[styles.note, n.visibleClient && styles.noteClient]}>
            <Text style={styles.muted}>
              {n.user ? fullName(n.user) : "Client"} · {formatDate(n.createdAt)}
              {n.visibleClient ? " · visible par le client" : " · interne"}
            </Text>
            <Text style={styles.valeur}>{n.contenu}</Text>
          </View>
        ))}
        {gerer && !ferme ? (
          <View style={styles.ajout}>
            <TextInput
              value={note}
              onChangeText={setNote}
              maxLength={MAX_NOTE}
              multiline
              placeholder="Ajouter une note…"
              placeholderTextColor={colors.text.muted}
              style={styles.input}
              accessibilityLabel="Nouvelle note"
            />
            <View style={styles.ligne}>
              <Text style={styles.valeur}>Visible par le client (email)</Text>
              <Switch
                value={visibleClient}
                onValueChange={setVisibleClient}
                accessibilityLabel="Visible par le client"
              />
            </View>
            <Pressable
              accessibilityRole="button"
              disabled={!note.trim() || vm.enCours !== null}
              onPress={() => void envoyerNote()}
              style={[
                styles.bouton,
                styles.boutonPrimaire,
                (!note.trim() || vm.enCours !== null) && styles.attenue,
              ]}
            >
              <Text style={styles.boutonPrimaireTexte}>
                {vm.enCours === "note"
                  ? "Envoi…"
                  : visibleClient
                    ? "Répondre au client"
                    : "Ajouter la note"}
              </Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      <View style={styles.carte}>
        <Text style={styles.section}>Historique</Text>
        {t.historique.map((h) => (
          <Text key={h.id} style={styles.histo}>
            {formatDate(h.createdAt)} · {SAV_STATUTS[h.statut]?.label ?? h.statut}
            {h.user ? ` · ${fullName(h.user)}` : ""}
          </Text>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background.DEFAULT },
  contenu: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing["3xl"] },
  chargement: { marginTop: spacing["2xl"] },
  carte: {
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: 14,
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
  titre: { fontSize: 18, fontWeight: "700", color: colors.text.DEFAULT },
  description: { color: colors.text.DEFAULT, marginTop: spacing.xs },
  section: { fontWeight: "700", color: colors.text.DEFAULT, marginBottom: spacing.xs },
  valeur: { color: colors.text.DEFAULT, flexShrink: 1 },
  muted: { color: colors.text.muted, fontSize: 12 },
  badge: {
    fontSize: 11,
    fontWeight: "700",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: "hidden",
  },
  lien: { paddingVertical: 4 },
  lienTexte: { color: colors.brand[700], fontWeight: "600" },
  puces: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  puce: {
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  puceTexte: { color: colors.text.muted, fontWeight: "600" },
  actions: { gap: spacing.sm },
  bouton: {
    minHeight: 46,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md,
  },
  boutonPrimaire: { backgroundColor: colors.brand[700] },
  boutonPrimaireTexte: { color: colors.white, fontWeight: "700" },
  boutonDanger: { borderWidth: 1, borderColor: "#FCA5A5", backgroundColor: colors.surface.DEFAULT },
  boutonDangerTexte: { color: colors.status.error, fontWeight: "700" },
  attenue: { opacity: 0.5 },
  photos: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  note: {
    borderLeftWidth: 3,
    borderLeftColor: colors.border.DEFAULT,
    paddingLeft: spacing.sm,
    gap: 2,
    marginTop: spacing.xs,
  },
  noteClient: { borderLeftColor: colors.brand[700] },
  ajout: { gap: spacing.sm, marginTop: spacing.sm },
  input: {
    minHeight: 80,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 10,
    padding: spacing.md,
    color: colors.text.DEFAULT,
    textAlignVertical: "top",
  },
  histo: { color: colors.text.DEFAULT, fontSize: 13 },
});
