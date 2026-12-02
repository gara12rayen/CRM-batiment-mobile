import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView } from "react-native";
import { Text, TextInput } from "@/shared/ui/Text";

type Props = {
  onSubmit: (email: string) => void;
  isLoading: boolean;
  errorMessage: string;
};

export default function ForgotPasswordView({
  onSubmit,
  isLoading,
  errorMessage,
}: Props) {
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
    <ScrollView style={{ flex: 1, backgroundColor: "white" }} contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 24 }} keyboardShouldPersistTaps="handled">
      <Text className="mb-2 text-2xl font-bold text-[#1E3A8A]">
        Mot de passe oublié ?
      </Text>

      <Text className="mb-6 text-base text-gray-600">
        Saisissez votre adresse e-mail pour recevoir un code de vérification.
      </Text>

      <Text className="mb-2 font-medium text-gray-800">Adresse e-mail</Text>

      <TextInput
        className="mb-2 rounded-xl border border-gray-300 px-4 py-3 text-base"
        value={email}
        onChangeText={setEmail}
        placeholder="nom@exemple.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        editable={!isLoading}
        accessibilityLabel="Adresse e-mail"
      />

      {!!validationError && (
        <Text className="mb-3 text-sm text-red-600">{validationError}</Text>
      )}

      {!!errorMessage && (
        <Text className="mb-3 text-sm text-red-600">{errorMessage}</Text>
      )}

      <Pressable
        className="items-center rounded-xl bg-[#2563EB] py-4"
        onPress={handlePress}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text className="font-semibold text-white">Envoyer le code</Text>
        )}
      </Pressable>
    </ScrollView>
  );
}
