import { useEffect } from "react";
import { Platform, StyleSheet } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { router } from "expo-router";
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

export type LoginFormValues = {
  email: string;
  password: string;
};

type LoginViewProps = {
  onLogin: (values: LoginFormValues) => Promise<void>;
  isLoading?: boolean;
  errorMessage?: string | null;
  /** Shown once (e.g. « Votre session a expiré… ») */
  infoMessage?: string | null;
  /** Email of the last account on this phone */
  initialEmail?: string | null;
};

export default function LoginView({
  onLogin,
  isLoading = false,
  errorMessage = null,
  infoMessage = null,
  initialEmail = null,
}: LoginViewProps) {
  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({ defaultValues: { email: "", password: "" } });

  // Prefill with the last account (arrives after the first render)
  useEffect(() => {
    if (initialEmail && !getValues("email")) setValue("email", initialEmail);
  }, [initialEmail, getValues, setValue]);

  const submit = async (values: LoginFormValues) => {
    await onLogin({ email: values.email.trim(), password: values.password });
  };

  return (
    <PageAuth
      titre="Connexion"
      intro="Vos chantiers, vos devis et vos équipes, au même endroit."
      piedDePage={
        <Text style={styles.pied}>La facturation et les réglages restent sur la version web.</Text>
      }
    >
      <Controller
        control={control}
        name="email"
        rules={{
          required: "L'adresse e-mail est obligatoire.",
          pattern: {
            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            message: "Veuillez saisir une adresse e-mail valide.",
          },
        }}
        render={({ field: { onChange, onBlur, value } }) => (
          <Champ
            libelle="Adresse e-mail"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            placeholder="nom@entreprise.com"
            keyboardType="email-address"
            autoComplete={Platform.OS === "web" ? "off" : "email"}
            editable={!isLoading}
            erreur={errors.email?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="password"
        rules={{ required: "Le mot de passe est obligatoire." }}
        render={({ field: { onChange, onBlur, value } }) => (
          <Champ
            libelle="Mot de passe"
            motDePasse
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            placeholder="Votre mot de passe"
            autoComplete={Platform.OS === "web" ? "off" : "current-password"}
            editable={!isLoading}
            erreur={errors.password?.message}
            returnKeyType="go"
            onSubmitEditing={() => void handleSubmit(submit)()}
          />
        )}
      />

      {!errorMessage ? <MessageAuth ton="info" texte={infoMessage} /> : null}
      <MessageAuth ton="erreur" texte={errorMessage} />

      <BoutonAuth
        libelle="Se connecter"
        libelleEnCours="Connexion en cours…"
        enCours={isLoading}
        onPress={() => void handleSubmit(submit)()}
      />
      <LienAuth
        libelle="Mot de passe oublié"
        onPress={() => router.push("/(auth)/forgot-password")}
      />
    </PageAuth>
  );
}

const styles = StyleSheet.create({
  pied: { textAlign: "center", fontSize: taille.petit, color: colors.text.muted },
});
