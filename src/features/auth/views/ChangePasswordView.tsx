import { Controller, useForm } from "react-hook-form";
import { PASSWORD_POLICY, type ChangePasswordCredentials } from "@/features/auth/models/auth.types";
import {
  BoutonAuth,
  Champ,
  MessageAuth,
  PageAuth,
  ReglesMotDePasse,
} from "@/features/auth/components/AuthUi";

type ChangePasswordViewProps = {
  onSubmit: (values: ChangePasswordCredentials) => Promise<void>;
  isLoading?: boolean;
  errorMessage?: string | null;
};

type FormValues = ChangePasswordCredentials & { confirmPassword: string };

const passwordRules = [
  {
    label: `Au moins ${PASSWORD_POLICY.minLength} caractères`,
    validate: (value: string) => value.length >= PASSWORD_POLICY.minLength,
  },
  {
    label: "Moins de 72 caractères",
    validate: (value: string) => value.length <= PASSWORD_POLICY.maxLength,
  },
  { label: "Une lettre minuscule", validate: (value: string) => /[a-z]/.test(value) },
  { label: "Une lettre majuscule", validate: (value: string) => /[A-Z]/.test(value) },
  { label: "Un chiffre", validate: (value: string) => /[0-9]/.test(value) },
];

export function ChangePasswordView({
  onSubmit,
  isLoading = false,
  errorMessage,
}: ChangePasswordViewProps) {
  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    mode: "onChange",
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const currentPassword = watch("currentPassword");
  const newPassword = watch("newPassword");
  const confirmPassword = watch("confirmPassword");

  const allRulesValid = passwordRules.every((rule) => rule.validate(newPassword));
  const passwordsMatch = confirmPassword.length > 0 && newPassword === confirmPassword;
  const canSubmit =
    currentPassword.length > 0 &&
    currentPassword.length <= PASSWORD_POLICY.maxLength &&
    allRulesValid &&
    passwordsMatch &&
    !isLoading;

  const submit = (values: FormValues) => {
    void onSubmit({
      currentPassword: values.currentPassword,
      newPassword: values.newPassword,
    });
  };

  return (
    <PageAuth
      titre="Changement obligatoire"
      intro="Pour sécuriser votre compte, choisissez un nouveau mot de passe avant de continuer."
    >
      <Controller
        control={control}
        name="currentPassword"
        rules={{
          required: "Le mot de passe actuel est obligatoire.",
          maxLength: { value: 72, message: "Maximum 72 caractères." },
        }}
        render={({ field: { onChange, onBlur, value } }) => (
          <Champ
            libelle="Mot de passe actuel"
            motDePasse
            placeholder="Votre mot de passe temporaire"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            maxLength={72}
            editable={!isLoading}
            erreur={errors.currentPassword?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="newPassword"
        rules={{
          required: "Le nouveau mot de passe est obligatoire.",
          validate: (value) =>
            passwordRules.every((rule) => rule.validate(value)) || PASSWORD_POLICY.description,
        }}
        render={({ field: { onChange, onBlur, value } }) => (
          <Champ
            libelle="Nouveau mot de passe"
            motDePasse
            placeholder="Choisissez un nouveau mot de passe"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            maxLength={72}
            editable={!isLoading}
            erreur={errors.newPassword?.message}
          />
        )}
      />
      <ReglesMotDePasse regles={passwordRules} valeur={newPassword} />

      <Controller
        control={control}
        name="confirmPassword"
        rules={{
          required: "Veuillez confirmer votre nouveau mot de passe.",
          validate: (value) => value === newPassword || "Les mots de passe ne correspondent pas.",
        }}
        render={({ field: { onChange, onBlur, value } }) => (
          <Champ
            libelle="Confirmer le nouveau mot de passe"
            motDePasse
            placeholder="Confirmez votre nouveau mot de passe"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            maxLength={72}
            editable={!isLoading}
            erreur={
              confirmPassword.length > 0 && !passwordsMatch
                ? "Les mots de passe ne correspondent pas."
                : null
            }
          />
        )}
      />
      {passwordsMatch ? (
        <MessageAuth ton="succes" texte="Les mots de passe correspondent." />
      ) : null}

      <MessageAuth ton="erreur" texte={errorMessage} />

      <BoutonAuth
        libelle="Confirmer le nouveau mot de passe"
        enCours={isLoading}
        desactive={!canSubmit}
        onPress={() => void handleSubmit(submit)()}
      />
    </PageAuth>
  );
}
