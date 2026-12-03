import { useState, type ReactNode } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, View, type TextInputProps } from "react-native";
import { colors } from "@/core/theme/colors";
import { hauteur, radius, spacing } from "@/core/theme/spacing";
import { taille } from "@/core/theme/taille";
import { ombre } from "@/core/theme/typography";
import { Icone } from "@/shared/ui/Icone";
import { Pressable } from "@/shared/ui/Pressable";
import { Text, TextInput } from "@/shared/ui/Text";

/**
 * Building blocks of the sign-in screens (login, forgotten password, code, new password,
 * required change). Same look as the rest of the app: page colour, BATILIA wordmark, one white
 * sheet with the form.
 */

/** Page: wordmark, title, one short sentence, then the white sheet with the form. */
export function PageAuth({
  titre,
  intro,
  children,
  piedDePage,
}: {
  titre: string;
  intro?: string;
  children: ReactNode;
  piedDePage?: ReactNode;
}) {
  return (
    <ScrollView
      style={s.page}
      contentContainerStyle={s.contenu}
      keyboardShouldPersistTaps="handled"
    >
      <View style={s.colonne}>
        <Text style={s.marque} accessibilityRole="header">
          BATILIA<Text style={s.point}>.</Text>
        </Text>
        <View style={s.feuille}>
          <Text style={s.titre}>{titre}</Text>
          {intro ? <Text style={s.intro}>{intro}</Text> : null}
          <View style={s.formulaire}>{children}</View>
        </View>
        {piedDePage}
      </View>
    </ScrollView>
  );
}

/** Label + field + error under it. `motDePasse` adds « Afficher / Masquer » inside the field. */
export function Champ({
  libelle,
  erreur,
  motDePasse,
  style,
  ...props
}: TextInputProps & { libelle: string; erreur?: string | null; motDePasse?: boolean }) {
  const [visible, setVisible] = useState(false);
  return (
    <View style={s.champ}>
      <Text style={s.libelle}>{libelle}</Text>
      <View style={[s.cadre, !!erreur && s.cadreErreur, props.editable === false && s.inactif]}>
        <TextInput
          placeholderTextColor={colors.text.muted}
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel={libelle}
          {...props}
          secureTextEntry={motDePasse ? !visible : props.secureTextEntry}
          style={[s.saisie, style]}
        />
        {motDePasse ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            onPress={() => setVisible((v) => !v)}
            hitSlop={6}
            style={s.oeil}
          >
            <Text style={s.oeilTexte}>{visible ? "Masquer" : "Afficher"}</Text>
          </Pressable>
        ) : null}
      </View>
      {erreur ? (
        <Text style={s.erreur} accessibilityRole="alert">
          {erreur}
        </Text>
      ) : null}
    </View>
  );
}

/** Blue full-width button; spinner while it works. */
export function BoutonAuth({
  libelle,
  enCours,
  libelleEnCours,
  desactive,
  onPress,
}: {
  libelle: string;
  enCours?: boolean;
  libelleEnCours?: string;
  desactive?: boolean;
  onPress: () => void;
}) {
  const off = !!desactive || !!enCours;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={libelle}
      accessibilityState={{ disabled: off, busy: !!enCours }}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [s.bouton, desactive && !enCours && s.boutonOff, pressed && s.appuye]}
    >
      {enCours ? <ActivityIndicator color={colors.white} /> : null}
      <Text style={s.boutonTexte}>{enCours && libelleEnCours ? libelleEnCours : libelle}</Text>
    </Pressable>
  );
}

/** Blue text link, centred. */
export function LienAuth({
  libelle,
  onPress,
  enCours,
}: {
  libelle: string;
  onPress: () => void;
  enCours?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="link"
      onPress={onPress}
      disabled={enCours}
      hitSlop={8}
      style={({ pressed }) => [s.lien, pressed && s.appuye]}
    >
      {enCours ? (
        <ActivityIndicator color={colors.brand[700]} />
      ) : (
        <Text style={s.lienTexte}>{libelle}</Text>
      )}
    </Pressable>
  );
}

type Ton = "erreur" | "info" | "succes";
const TONS: Record<
  Ton,
  { fond: string; texte: string; icone: "alert-circle" | "information-circle" | "checkmark-circle" }
> = {
  erreur: { fond: colors.status.errorSoft, texte: colors.status.errorText, icone: "alert-circle" },
  info: { fond: colors.brand[100], texte: colors.brand[800], icone: "information-circle" },
  succes: {
    fond: colors.status.successSoft,
    texte: colors.status.success,
    icone: "checkmark-circle",
  },
};

/** Coloured message with its icon (error red, information blue, success green). */
export function MessageAuth({ ton, texte }: { ton: Ton; texte?: string | null }) {
  if (!texte) return null;
  const t = TONS[ton];
  return (
    <View style={[s.message, { backgroundColor: t.fond }]} accessibilityRole="alert">
      <Icone nom={t.icone} actif taille={18} couleur={t.texte} />
      <Text style={[s.messageTexte, { color: t.texte }]}>{texte}</Text>
    </View>
  );
}

/** Password rules ticked as the user types. */
export function ReglesMotDePasse({
  regles,
  valeur,
}: {
  regles: { label: string; validate: (v: string) => boolean }[];
  valeur: string;
}) {
  return (
    <View style={s.regles} accessibilityLabel="Règles du mot de passe">
      {regles.map((r) => {
        const ok = valeur.length > 0 && r.validate(valeur);
        return (
          <View key={r.label} style={s.regle}>
            <Icone
              nom={ok ? "checkmark-circle" : "ellipse"}
              actif={ok}
              taille={16}
              couleur={ok ? colors.status.success : colors.border.strong}
            />
            <Text style={[s.regleTexte, ok && s.regleOk]}>{r.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background.DEFAULT },
  contenu: { flexGrow: 1, justifyContent: "center", padding: spacing.xl },
  colonne: { width: "100%", maxWidth: 420, alignSelf: "center", gap: spacing.lg },
  marque: {
    fontSize: taille.grand,
    fontWeight: "800",
    letterSpacing: 0.3,
    color: colors.text.DEFAULT,
  },
  point: { color: colors.ambre.DEFAULT },
  feuille: {
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.sm,
    ...ombre,
  },
  titre: { fontSize: taille.titre, fontWeight: "800", color: colors.text.DEFAULT },
  intro: { fontSize: taille.corps, lineHeight: 23, color: colors.text.muted },
  formulaire: { marginTop: spacing.md, gap: spacing.lg },
  champ: { gap: 6 },
  libelle: { fontSize: taille.petit, fontWeight: "700", color: colors.text.DEFAULT },
  cadre: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: hauteur.champ,
    borderWidth: 1.5,
    borderColor: colors.border.strong,
    borderRadius: radius.md,
    backgroundColor: colors.surface.DEFAULT,
  },
  cadreErreur: { borderColor: colors.status.error },
  inactif: { opacity: 0.6 },
  saisie: {
    flex: 1,
    minHeight: hauteur.champ,
    paddingHorizontal: spacing.lg,
    fontSize: taille.corps,
    color: colors.text.DEFAULT,
  },
  oeil: { paddingHorizontal: spacing.md, minHeight: hauteur.champ, justifyContent: "center" },
  oeilTexte: { fontSize: taille.petit, fontWeight: "700", color: colors.brand[700] },
  erreur: { fontSize: taille.petit, color: colors.status.errorText },
  bouton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    minHeight: hauteur.bouton,
    borderRadius: radius.md,
    backgroundColor: colors.brand[700],
  },
  boutonOff: { backgroundColor: colors.border.strong },
  boutonTexte: { fontSize: taille.corps, fontWeight: "800", color: colors.white },
  appuye: { opacity: 0.8 },
  lien: { alignSelf: "center", paddingVertical: 10, minHeight: 44, justifyContent: "center" },
  lienTexte: { fontSize: taille.corps, fontWeight: "700", color: colors.brand[700] },
  message: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  messageTexte: { flex: 1, fontSize: taille.petit, fontWeight: "600", lineHeight: 20 },
  regles: {
    gap: 6,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.background.DEFAULT,
  },
  regle: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  regleTexte: { fontSize: taille.petit, color: colors.text.muted },
  regleOk: { color: colors.status.success, fontWeight: "600" },
});
