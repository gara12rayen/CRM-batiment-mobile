import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { router, type Href } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "@/core/theme/colors";
import { hauteur, radius, spacing } from "@/core/theme/spacing";
import { Text } from "./Text";

/** What expo-router's Tabs give to a custom bar (only the parts used here). */
type Navigation = {
  emit?: (e: { type: "tabPress"; target: string; canPreventDefault: true }) => {
    defaultPrevented: boolean;
  };
  navigate?: (name: string) => void;
};

type Props = {
  state: { index: number; routes: { key: string; name: string }[] };
  descriptors: Record<string, { options: { title?: string }; navigation?: Navigation }>;
  /** Not given by every version of the router: the bar falls back on the tab's own navigation */
  navigation?: Navigation;
  /** Route names this role sees, in order */
  visibles: string[];
};

/** Up to 5 tabs share the width; more tabs scroll sideways. */
const MAX_SANS_DEFILEMENT = 5;

/**
 * Bottom bar of BATILIA: words only (no icons), the open tab in a light-blue pill.
 */
export function BarreOnglets({ state, descriptors, navigation, visibles }: Props) {
  const { bottom } = useSafeAreaInsets();
  const routes = state.routes.filter((r) => visibles.includes(r.name));
  const courante = state.routes[state.index]?.key;
  const defile = routes.length > MAX_SANS_DEFILEMENT;

  const onglets = routes.map((r) => {
    const actif = r.key === courante;
    const ouvrir = () => {
      const nav = navigation ?? descriptors[r.key]?.navigation;
      const e = nav?.emit?.({ type: "tabPress", target: r.key, canPreventDefault: true });
      if (actif || e?.defaultPrevented) return;
      if (nav?.navigate) nav.navigate(r.name);
      else router.navigate((r.name === "index" ? "/" : `/${r.name}`) as Href);
    };
    return (
      <Pressable
        key={r.key}
        accessibilityRole="tab"
        accessibilityState={{ selected: actif }}
        onPress={ouvrir}
        style={[styles.onglet, !defile && styles.ongletFlex, actif && styles.actif]}
      >
        <Text numberOfLines={1} style={[styles.texte, actif && styles.texteActif]}>
          {descriptors[r.key]?.options.title ?? r.name}
        </Text>
      </Pressable>
    );
  });

  return (
    <View
      accessibilityRole="tablist"
      style={[styles.barre, { paddingBottom: Math.max(bottom, spacing.sm) }]}
    >
      {defile ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.rangee}
        >
          {onglets}
        </ScrollView>
      ) : (
        <View style={styles.rangee}>{onglets}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  barre: {
    backgroundColor: colors.surface.DEFAULT,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border.DEFAULT,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  rangee: { flexDirection: "row", gap: spacing.xs, flexGrow: 1 },
  onglet: {
    height: hauteur.onglet,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  ongletFlex: { flex: 1, paddingHorizontal: 2 },
  actif: { backgroundColor: colors.brand[100] },
  texte: { fontSize: 13, fontWeight: "700", color: colors.text.muted },
  texteActif: { color: colors.brand[800] },
});
