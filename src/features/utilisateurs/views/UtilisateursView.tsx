import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from "react-native";
import { taille } from "@/core/theme/taille";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { useAccess } from "@/features/access/AccessProvider";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { RetourMessage } from "@/shared/components/RetourMessage";
import { dateCourte, nomComplet, roleLibelle, type Utilisateur } from "../models/Utilisateur";
import { useUtilisateursViewModel } from "../viewmodels/useUtilisateursViewModel";

export function UtilisateursView() {
  const vm = useUtilisateursViewModel();
  const { user } = useAccess();
  const moi = user ? Number(user.id) : null;

  return (
    <FlatList
      style={styles.page}
      contentContainerStyle={styles.liste}
      data={vm.items}
      keyExtractor={(u) => String(u.id)}
      refreshControl={<RefreshControl refreshing={vm.rafraichissement} onRefresh={vm.actualiser} />}
      onEndReachedThreshold={0.4}
      onEndReached={() => void vm.chargerSuite()}
      ListHeaderComponent={
        <View style={styles.entete}>
          {!vm.chargement && !vm.erreurChargement ? (
            <Text style={styles.compte}>
              {vm.total} compte{vm.total > 1 ? "s" : ""}
            </Text>
          ) : null}
          <RetourMessage retour={vm.retour} onFermer={vm.effacerRetour} />
          {vm.erreurChargement ? <ErrorMessage message={vm.erreurChargement} /> : null}
          {vm.chargement ? (
            <ActivityIndicator color={colors.brand[700]} style={styles.chargement} />
          ) : null}
        </View>
      }
      ListEmptyComponent={
        !vm.chargement && !vm.erreurChargement ? (
          <Text style={styles.vide}>Aucun compte.</Text>
        ) : null
      }
      ListFooterComponent={vm.suite ? <ActivityIndicator color={colors.brand[700]} /> : null}
      renderItem={({ item }) => (
        <CarteUtilisateur
          utilisateur={item}
          estMoi={item.id === moi}
          enCours={vm.enCours === item.id}
          occupe={vm.enCours !== null}
          onDesactiver={() => vm.desactiver(item)}
          onReactiver={() => vm.reactiver(item)}
          onReinitialiser={() => vm.reinitialiser(item)}
        />
      )}
    />
  );
}

type CarteProps = {
  utilisateur: Utilisateur;
  estMoi: boolean;
  enCours: boolean;
  occupe: boolean;
  onDesactiver: () => void;
  onReactiver: () => void;
  onReinitialiser: () => void;
};

function CarteUtilisateur({
  utilisateur: u,
  estMoi,
  enCours,
  occupe,
  onDesactiver,
  onReactiver,
  onReinitialiser,
}: CarteProps) {
  return (
    <View style={[styles.carte, !u.actif && styles.carteInactive]}>
      <View style={styles.ligne}>
        <Text style={styles.nom} numberOfLines={1}>
          {nomComplet(u)}
          {estMoi ? <Text style={styles.moi}> (vous)</Text> : null}
        </Text>
        <Text style={[styles.badge, u.actif ? styles.badgeActif : styles.badgeInactif]}>
          {u.actif ? "Actif" : "Inactif"}
        </Text>
      </View>
      <Text style={styles.email} numberOfLines={1}>
        {u.email}
      </Text>
      <View style={styles.badges}>
        <Text style={[styles.badge, styles.badgeRole]}>{roleLibelle(u.role)}</Text>
        {u.mustChangePassword ? (
          <Text style={[styles.badge, styles.badgeAttente]}>Mot de passe à changer</Text>
        ) : null}
      </View>
      <Text style={styles.meta}>
        Créé le {dateCourte(u.createdAt)} · Dernière connexion :{" "}
        {u.lastLoginAt ? dateCourte(u.lastLoginAt) : "jamais"}
      </Text>

      <View style={styles.actions}>
        {enCours ? (
          <ActivityIndicator color={colors.brand[700]} style={styles.chargementAction} />
        ) : (
          <>
            {estMoi ? null : u.actif ? (
              <BoutonAction label="Désactiver" danger disabled={occupe} onPress={onDesactiver} />
            ) : (
              <BoutonAction label="Réactiver" disabled={occupe} onPress={onReactiver} />
            )}
            <BoutonAction
              label="Réinitialiser le mot de passe"
              disabled={occupe || !u.actif}
              onPress={onReinitialiser}
            />
          </>
        )}
      </View>
    </View>
  );
}

function BoutonAction({
  label,
  onPress,
  disabled,
  danger,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.bouton,
        danger && styles.boutonDanger,
        (pressed || disabled) && styles.attenue,
      ]}
    >
      <Text style={[styles.boutonTexte, danger && styles.boutonDangerTexte]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background.DEFAULT },
  liste: { padding: spacing.lg, gap: spacing.sm, paddingBottom: spacing["3xl"] },
  entete: { gap: spacing.sm, marginBottom: spacing.xs },
  compte: { color: colors.text.muted, fontWeight: "600" },
  chargement: { marginVertical: spacing.lg },
  vide: { color: colors.text.muted, textAlign: "center", paddingVertical: spacing.xl },
  carte: {
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    padding: spacing.md,
    gap: spacing.xs,
  },
  carteInactive: { backgroundColor: colors.surface.muted },
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  nom: { flex: 1, color: colors.text.DEFAULT, fontSize: taille.corps, fontWeight: "700" },
  moi: { color: colors.text.muted, fontWeight: "500", fontSize: taille.petit },
  email: { color: colors.text.muted },
  badges: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
  badge: {
    fontSize: taille.legende,
    fontWeight: "700",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: "hidden",
  },
  badgeActif: { color: colors.status.success, backgroundColor: colors.status.successSoft },
  badgeInactif: { color: colors.text.muted, backgroundColor: colors.border.DEFAULT },
  badgeRole: { color: colors.brand[900], backgroundColor: colors.brand[100] },
  badgeAttente: { color: colors.status.warning, backgroundColor: colors.ambre.doux },
  meta: { color: colors.text.muted, fontSize: taille.legende },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginTop: spacing.sm },
  chargementAction: { paddingVertical: spacing.sm },
  bouton: {
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    minHeight: 40,
    justifyContent: "center",
  },
  boutonTexte: { color: colors.brand[700], fontWeight: "600", fontSize: taille.petit },
  boutonDanger: { borderColor: colors.status.errorBord },
  boutonDangerTexte: { color: colors.status.error },
  attenue: { opacity: 0.5 },
});
