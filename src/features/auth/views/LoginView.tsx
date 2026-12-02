import { useEffect, useState } from "react";
import { ActivityIndicator, Platform, Pressable, ScrollView, View } from "react-native";
import { Text, TextInput } from "@/shared/ui/Text";
import { Controller, useForm } from "react-hook-form";
import { colors, ombre, radius, spacing } from "@/core/theme";
import { router } from "expo-router";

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
  const [showPassword, setShowPassword] = useState(false);

  // Initializes the form and tracks validation errors.
  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Prefill with the last account (arrives after the first render)
  useEffect(() => {
    if (initialEmail && !getValues("email")) setValue("email", initialEmail);
  }, [initialEmail, getValues, setValue]);

  const submit = async (values: LoginFormValues) => {
    await onLogin({
      email: values.email.trim(),
      password: values.password,
    });
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background.DEFAULT }}
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: "center",
        paddingHorizontal: 24,
        paddingVertical: 24,
      }}
      keyboardShouldPersistTaps="handled"
    >
      <View className="w-full self-center" style={{ maxWidth: 420 }}>
        {/* Header: BATILIA wordmark, amber dot */}
        <View style={{ marginBottom: 28, gap: 10 }}>
          <Text
            style={{
              fontSize: 40,
              fontWeight: "800",
              letterSpacing: 0.5,
              lineHeight: 44,
              color: colors.text.DEFAULT,
            }}
            accessibilityRole="header"
          >
            BATILIA<Text style={{ color: colors.ambre.DEFAULT }}>.</Text>
          </Text>
          <Text
            style={{ fontSize: 17, fontWeight: "500", color: colors.text.muted, maxWidth: 300 }}
          >
            Vos chantiers, vos devis et vos équipes, au même endroit.
          </Text>
        </View>

        {/* Login card */}
        <View
          className="p-6"
          style={{
            backgroundColor: colors.surface.DEFAULT,
            borderRadius: radius.xl,
            ...ombre,
          }}
        >
          <Text
            className="mb-5"
            style={{ fontSize: 20, fontWeight: "700", color: colors.text.DEFAULT }}
          >
            Connexion
          </Text>

          {/* Email */}
          <View className="mb-4">
            <Text className="mb-2 text-sm font-semibold" style={{ color: colors.text.DEFAULT }}>
              Adresse e-mail
            </Text>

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
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="nom@entreprise.com"
                  placeholderTextColor={colors.text.muted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete={Platform.OS === "web" ? "off" : "email"}
                  editable={!isLoading}
                  accessibilityLabel="Adresse e-mail"
                  className="border px-4 py-3"
                  style={{
                    color: colors.text.DEFAULT,
                    backgroundColor: colors.surface.DEFAULT,
                    borderColor: errors.email ? colors.status.error : colors.border.strong,
                    borderWidth: 1.5,
                    borderRadius: radius.md,
                    minHeight: 52,
                    fontSize: 16,
                  }}
                />
              )}
            />

            {errors.email && (
              <Text
                className="mt-1 text-sm"
                style={{ color: colors.status.error }}
                accessibilityRole="alert"
              >
                {errors.email.message}
              </Text>
            )}
          </View>

          {/* Password */}
          <View className="mb-5">
            <Text className="mb-2 text-sm font-semibold" style={{ color: colors.text.DEFAULT }}>
              Mot de passe
            </Text>

            <View
              className="flex-row items-center border"
              style={{
                backgroundColor: colors.surface.DEFAULT,
                borderColor: errors.password ? colors.status.error : colors.border.strong,
                borderWidth: 1.5,
                borderRadius: radius.md,
                minHeight: 52,
              }}
            >
              <Controller
                control={control}
                name="password"
                rules={{
                  required: "Le mot de passe est obligatoire.",
                }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="Votre mot de passe"
                    placeholderTextColor={colors.text.muted}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete={Platform.OS === "web" ? "off" : "current-password"}
                    editable={!isLoading}
                    accessibilityLabel="Mot de passe"
                    className="flex-1 px-4 py-3"
                    style={{ color: colors.text.DEFAULT, fontSize: 16 }}
                  />
                )}
              />

              <Pressable
                onPress={() => setShowPassword((current) => !current)}
                disabled={isLoading}
                accessibilityRole="button"
                accessibilityLabel={
                  showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"
                }
                className="px-3 py-3"
              >
                <Text className="text-sm font-semibold" style={{ color: colors.brand[700] }}>
                  {showPassword ? "Masquer" : "Afficher"}
                </Text>
              </Pressable>
            </View>

            {errors.password && (
              <Text
                className="mt-1 text-sm"
                style={{ color: colors.status.error }}
                accessibilityRole="alert"
              >
                {errors.password.message}
              </Text>
            )}
          </View>

          {/* Information (session expired…) */}
          {infoMessage && !errorMessage && (
            <View
              className="mb-4 p-3"
              style={{
                backgroundColor: colors.brand[100],
                borderRadius: radius.md,
              }}
            >
              <Text
                className="text-sm"
                style={{ color: colors.status.info }}
                accessibilityRole="alert"
              >
                {infoMessage}
              </Text>
            </View>
          )}

          {/* Backend error */}
          {errorMessage && (
            <View
              className="mb-4 p-3"
              style={{
                backgroundColor: colors.status.errorSoft,
                borderRadius: radius.md,
              }}
            >
              <Text
                className="text-sm"
                style={{ color: colors.status.errorText, fontWeight: "600" }}
                accessibilityRole="alert"
              >
                {errorMessage}
              </Text>
            </View>
          )}

          {/* Submit button */}
          <Pressable
            onPress={() => void handleSubmit(submit)()}
            disabled={isLoading}
            accessibilityRole="button"
            accessibilityLabel="Se connecter"
            className="flex-row items-center justify-center mt-1 px-4"
            style={{
              backgroundColor: isLoading ? colors.brand[500] : colors.brand[700],
              borderRadius: radius.md,
              minHeight: 52,
              opacity: isLoading ? 0.8 : 1,
            }}
          >
            {isLoading && (
              <ActivityIndicator color={colors.white} style={{ marginRight: spacing.sm }} />
            )}

            <Text className="text-base font-bold text-white">
              {isLoading ? "Connexion en cours..." : "Se connecter"}
            </Text>
          </Pressable>
          <Pressable
            className="self-center"
            accessibilityRole="link"
            hitSlop={8}
            style={{ paddingVertical: 10, marginTop: 6 }}
            onPress={() => router.push("/(auth)/forgot-password")}
          >
            <Text style={{ fontWeight: "600", fontSize: 15, color: colors.brand[700] }}>
              Mot de passe oublié
            </Text>
          </Pressable>
        </View>

        {/* Footer */}
        <Text className="mt-6 text-center" style={{ color: colors.text.muted, fontSize: 14 }}>
          La facturation et les réglages restent sur la version web.
        </Text>
      </View>
    </ScrollView>
  );
}
