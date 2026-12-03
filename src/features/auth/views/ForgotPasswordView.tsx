import { useState } from "react";
import { router } from "expo-router";
import {
  BoutonAuth,
  Champ,
  LienAuth,
  MessageAuth,
  PageAuth,
} from "@/features/auth/components/AuthUi";

type Props = {
  onSubmit: (email: string) => void;
  isLoading: boolean;
  errorMessage: string;
};

export default function ForgotPasswordView({ onSubmit, isLoading, errorMessage }: Props) {
  const [email, setEmail] = useState("");
  const [validationError, setValidationError] = useState("");

  function handlePress() {
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setValidationError("Veuillez saisir une adresse e-mail valide.");
      return;
    }
    setValidationError("");
    onSubmit(normalizedEmail);
  }

  return (
    <PageAuth
      titre="Mot de passe oublié"
      intro="Saisissez votre adresse e-mail : vous recevrez un code de vérification."
    >
      <Champ
        libelle="Adresse e-mail"
        value={email}
        onChangeText={setEmail}
        placeholder="nom@entreprise.com"
        keyboardType="email-address"
        editable={!isLoading}
        erreur={validationError}
        returnKeyType="send"
        onSubmitEditing={handlePress}
      />
      <MessageAuth ton="erreur" texte={errorMessage} />
      <BoutonAuth libelle="Envoyer le code" enCours={isLoading} onPress={handlePress} />
      {router.canGoBack() ? (
        <LienAuth libelle="Retour à la connexion" onPress={() => router.back()} />
      ) : null}
    </PageAuth>
  );
}
