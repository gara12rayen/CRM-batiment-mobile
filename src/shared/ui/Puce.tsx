import { StyleSheet, View } from "react-native";
import { taille } from "@/core/theme/taille";
import { Text } from "@/shared/ui/Text";
import { colors, radius } from "@/core/theme";

export type TonPuce = "neutre" | "info" | "succes" | "afaire" | "urgent";

const TONS: Record<TonPuce, { fond: string; texte: string }> = {
  neutre: { fond: colors.surface.muted, texte: colors.text.secondaire },
  info: { fond: colors.brand[100], texte: colors.brand[800] },
  succes: { fond: colors.status.successSoft, texte: colors.status.success },
  afaire: { fond: colors.ambre.doux, texte: colors.ambre.texte },
  urgent: { fond: colors.status.errorSoft, texte: colors.status.errorText },
};

/** Small rounded status word (« À voir », « 1 urgent », « Signé »…). */
export function Puce({ texte, ton = "neutre" }: { texte: string; ton?: TonPuce }) {
  const t = TONS[ton];
  return (
    <View style={[styles.puce, { backgroundColor: t.fond }]}>
      <Text style={[styles.texte, { color: t.texte }]} numberOfLines={1}>
        {texte}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  puce: { borderRadius: radius.full, paddingVertical: 4, paddingHorizontal: 10 },
  texte: { fontSize: taille.petit, fontWeight: "700" },
});
