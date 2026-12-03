import { useEffect, useRef } from "react";
import { taille } from "@/core/theme/taille";
import { Animated, Modal, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "@/core/theme/colors";
import { radius, spacing } from "@/core/theme/spacing";
import { Icone } from "./Icone";
import { parGroupe, type Rubrique } from "./rubriques";
import { Text } from "./Text";

const ROLE: Record<string, string> = {
  ADMIN: "Administrateur",
  TECHNICO: "Technico-commercial",
  CHEF_CHANTIER: "Chef de chantier",
  SOUS_TRAITANT: "Sous-traitant",
  ASSISTANTE: "Assistante",
};

type Props = {
  ouvert: boolean;
  onFermer: () => void;
  rubriques: Rubrique[];
  /** Route name of the open section (« index », « devis »…) */
  courante: string | null;
  onOuvrir: (r: Rubrique) => void;
  onDeconnexion: () => void;
  utilisateur: { nom: string; prenom: string; role: string } | null;
};

const NUIT = colors.text.DEFAULT;

const initiales = (u: { nom: string; prenom: string }) =>
  `${u.prenom.trim().charAt(0)}${u.nom.trim().charAt(0)}`.toUpperCase() || "?";

/**
 * Left side menu: the sections of the role grouped by trade (sales, job site, follow-up,
 * account), each group with its soft colour behind the icon; the open one in night blue.
 */
export function MenuLateral({
  ouvert,
  onFermer,
  rubriques,
  courante,
  onOuvrir,
  onDeconnexion,
  utilisateur,
}: Props) {
  const { width } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const largeur = Math.min(320, Math.round(width * 0.84));
  const x = useRef(new Animated.Value(-largeur)).current;

  useEffect(() => {
    if (ouvert) {
      x.setValue(-largeur);
      Animated.timing(x, { toValue: 0, duration: 220, useNativeDriver: true }).start();
    }
  }, [ouvert, largeur, x]);

  const fermer = (ensuite?: () => void) =>
    Animated.timing(x, { toValue: -largeur, duration: 160, useNativeDriver: true }).start(() => {
      onFermer();
      ensuite?.();
    });

  return (
    <Modal
      visible={ouvert}
      transparent
      animationType="fade"
      onRequestClose={() => fermer()}
      statusBarTranslucent
    >
      <View style={styles.fond}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Fermer le menu"
          style={StyleSheet.absoluteFill}
          onPress={() => fermer()}
        />
        <Animated.View
          accessibilityViewIsModal
          style={[
            styles.panneau,
            { width: largeur, paddingTop: top + spacing.md, transform: [{ translateX: x }] },
          ]}
        >
          <View style={styles.entete}>
            <Text style={styles.marque}>
              BATILIA<Text style={styles.point}>.</Text>
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fermer le menu"
              hitSlop={10}
              onPress={() => fermer()}
              style={styles.fermer}
            >
              <Icone nom="close" actif taille={22} couleur={NUIT} />
            </Pressable>
          </View>

          {utilisateur ? (
            <View style={styles.compte}>
              <View style={styles.avatar}>
                <Text style={styles.avatarTexte}>{initiales(utilisateur)}</Text>
              </View>
              <View style={styles.flex}>
                <Text style={styles.nom} numberOfLines={1}>
                  {`${utilisateur.prenom} ${utilisateur.nom}`.trim()}
                </Text>
                <Text style={styles.role}>{ROLE[utilisateur.role] ?? utilisateur.role}</Text>
              </View>
            </View>
          ) : null}

          <ScrollView
            style={styles.liste}
            contentContainerStyle={{ paddingBottom: spacing.md }}
            showsVerticalScrollIndicator={false}
          >
            {parGroupe(rubriques).map((g) => {
              const teinte = colors.teintes[g.teinte];
              return (
                <View key={g.id} style={styles.groupe}>
                  {g.titre ? <Text style={styles.groupeTitre}>{g.titre}</Text> : null}
                  {g.rubriques.map((r) => {
                    const actif = r.name === courante;
                    return (
                      <Pressable
                        key={r.name}
                        accessibilityRole="menuitem"
                        accessibilityState={{ selected: actif }}
                        onPress={() => fermer(() => onOuvrir(r))}
                        style={({ pressed }) => [
                          styles.ligne,
                          actif && styles.ligneActive,
                          pressed && !actif && styles.appuye,
                        ]}
                      >
                        <View
                          style={[
                            styles.tuile,
                            {
                              backgroundColor: actif
                                ? colors.white
                                : g.teinte === "neutre"
                                  ? colors.surface.muted
                                  : teinte.fond,
                            },
                          ]}
                        >
                          <Icone
                            nom={r.icone}
                            actif={actif}
                            taille={20}
                            couleur={g.teinte === "neutre" || actif ? NUIT : teinte.texte}
                          />
                        </View>
                        <Text style={[styles.titre, actif && styles.titreActif]}>{r.titre}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              );
            })}
          </ScrollView>

          <Pressable
            accessibilityRole="button"
            onPress={() => fermer(onDeconnexion)}
            style={({ pressed }) => [
              styles.ligne,
              styles.deconnexion,
              { marginBottom: bottom + spacing.md },
              pressed && styles.appuye,
            ]}
          >
            <View style={[styles.tuile, { backgroundColor: colors.status.errorSoft }]}>
              <Icone nom="log-out" taille={20} couleur={colors.status.errorText} />
            </View>
            <Text style={[styles.titre, styles.deconnexionTexte]}>Déconnexion</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fond: { flex: 1, backgroundColor: "rgba(15,23,42,0.45)" },
  panneau: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: colors.background.DEFAULT,
    borderTopRightRadius: 28,
    borderBottomRightRadius: 28,
    paddingHorizontal: spacing.md,
  },
  entete: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
  },
  marque: { fontSize: taille.grand, fontWeight: "800", letterSpacing: 0.5, color: NUIT },
  point: { color: colors.ambre.DEFAULT },
  fermer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface.DEFAULT,
  },
  compte: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: spacing.md,
    padding: 12,
    borderRadius: radius.lg,
    backgroundColor: colors.surface.DEFAULT,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: NUIT,
  },
  avatarTexte: { color: colors.white, fontSize: taille.corps, fontWeight: "800" },
  flex: { flex: 1 },
  nom: { fontSize: taille.corps, fontWeight: "700", color: NUIT },
  role: { fontSize: taille.petit, color: colors.text.muted },
  liste: { marginTop: spacing.sm },
  groupe: { marginTop: spacing.sm, gap: 2 },
  groupeTitre: {
    fontSize: taille.petit,
    fontWeight: "700",
    color: colors.text.muted,
    paddingHorizontal: 8,
    paddingTop: 6,
    paddingBottom: 4,
  },
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 52,
    paddingHorizontal: 8,
    borderRadius: radius.md,
  },
  ligneActive: { backgroundColor: NUIT },
  appuye: { opacity: 0.7 },
  tuile: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  titre: { fontSize: taille.corps, fontWeight: "600", color: NUIT },
  titreActif: { fontWeight: "800", color: colors.white },
  deconnexion: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border.DEFAULT,
    borderRadius: 0,
    paddingTop: 8,
  },
  deconnexionTexte: { color: colors.status.errorText },
});
