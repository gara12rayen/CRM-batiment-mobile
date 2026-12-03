import { StyleSheet } from "react-native";
import { colors } from "@/core/theme/colors";
import { taille } from "@/core/theme/taille";
import { Text } from "@/shared/ui/Text";
import {
  BoutonAuth,
  Champ,
  LienAuth,
  MessageAuth,
  PageAuth,
} from "@/features/auth/components/AuthUi";

type Props = {
  email?: string;
  code: string;
  setCode: (value: string) => void;
  remainingSeconds: number;
  timerLabel: string;
  isLoading: boolean;
  isResending: boolean;
  errorMessage: string;
  infoMessage: string;
  handleVerify: () => void;
  handleResend: () => void;
};

export default function VerifyResetCodeView({
  email,
  code,
  setCode,
  remainingSeconds,
  timerLabel,
  isLoading,
  isResending,
  errorMessage,
  infoMessage,
  handleVerify,
  handleResend,
}: Props) {
  const expire = remainingSeconds <= 0;
  return (
    <PageAuth
      titre="Vérification du code"
      intro={`Saisissez le code à 6 chiffres reçu par e-mail${email ? ` à ${email}` : ""}.`}
    >
      <Champ
        libelle="Code de vérification"
        accessibilityLabel="Code de vérification à six chiffres"
        value={code}
        onChangeText={(value) => setCode(value.replace(/\D/g, "").slice(0, 6))}
        keyboardType="number-pad"
        maxLength={6}
        placeholder="000000"
        editable={!isLoading}
        style={styles.code}
      />
      <Text style={[styles.minuteur, expire && styles.expire]}>
        {expire
          ? "Le code a expiré : demandez-en un nouveau."
          : `Le code expire dans ${timerLabel}`}
      </Text>
      <MessageAuth ton="erreur" texte={errorMessage} />
      <MessageAuth ton="succes" texte={infoMessage} />
      <BoutonAuth
        libelle="Vérifier le code"
        enCours={isLoading}
        desactive={expire}
        onPress={handleVerify}
      />
      <LienAuth libelle="Renvoyer le code" enCours={isResending} onPress={handleResend} />
    </PageAuth>
  );
}

const styles = StyleSheet.create({
  code: {
    textAlign: "center",
    fontSize: taille.titre,
    fontWeight: "800",
    letterSpacing: 8,
  },
  minuteur: { textAlign: "center", fontSize: taille.petit, color: colors.text.muted },
  expire: { color: colors.status.errorText, fontWeight: "600" },
});
