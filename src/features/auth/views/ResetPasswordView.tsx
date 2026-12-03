import { useState } from "react";
import {
  BoutonAuth,
  Champ,
  MessageAuth,
  PageAuth,
  ReglesMotDePasse,
} from "@/features/auth/components/AuthUi";

type Props = {
  email?: string;
  isLoading: boolean;
  errorMessage: string;
  successMessage: string;
  handleSubmit: (password: string) => void;
};

const passwordRules = [
  { label: "Au moins 10 caractères", validate: (value: string) => value.length >= 10 },
  { label: "72 caractères maximum", validate: (value: string) => value.length <= 72 },
  { label: "Une lettre minuscule", validate: (value: string) => /[a-z]/.test(value) },
  { label: "Une lettre majuscule", validate: (value: string) => /[A-Z]/.test(value) },
  { label: "Un chiffre", validate: (value: string) => /\d/.test(value) },
];

export default function ResetPasswordView({
  isLoading,
  errorMessage,
  successMessage,
  handleSubmit,
}: Props) {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [validationError, setValidationError] = useState("");

  const passwordIsValid = passwordRules.every((rule) => rule.validate(password));
  const passwordsMatch = confirmation.length > 0 && password === confirmation;

  function handlePress() {
    setValidationError("");
    if (!passwordIsValid) {
      setValidationError("Veuillez respecter toutes les règles du mot de passe.");
      return;
    }
    if (!passwordsMatch) {
      setValidationError("Les mots de passe ne correspondent pas.");
      return;
    }
    handleSubmit(password);
  }

  return (
    <PageAuth
      titre="Nouveau mot de passe"
      intro="Choisissez un nouveau mot de passe pour votre compte."
    >
      <Champ
        libelle="Nouveau mot de passe"
        motDePasse
        value={password}
        onChangeText={setPassword}
        maxLength={72}
        editable={!isLoading}
        placeholder="Saisissez votre nouveau mot de passe"
      />
      <ReglesMotDePasse regles={passwordRules} valeur={password} />
      <Champ
        libelle="Confirmer le mot de passe"
        motDePasse
        value={confirmation}
        onChangeText={setConfirmation}
        maxLength={72}
        editable={!isLoading}
        placeholder="Confirmez votre mot de passe"
        erreur={
          confirmation.length > 0 && !passwordsMatch
            ? "Les mots de passe ne correspondent pas."
            : null
        }
      />
      {passwordsMatch ? (
        <MessageAuth ton="succes" texte="Les mots de passe correspondent." />
      ) : null}
      <MessageAuth ton="erreur" texte={validationError || errorMessage} />
      <MessageAuth ton="succes" texte={successMessage} />
      <BoutonAuth
        libelle="Réinitialiser le mot de passe"
        enCours={isLoading}
        desactive={!passwordIsValid || !passwordsMatch}
        onPress={handlePress}
      />
    </PageAuth>
  );
}
