import "../global.css";
import { taille } from "@/core/theme/taille";
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from "@expo-google-fonts/plus-jakarta-sans";
import { Stack } from "expo-router";
import { TitreEcran } from "@/shared/ui/TitreEcran";
import { Annonces } from "@/shared/ui/Annonces";
import { StatusBar } from "expo-status-bar";
import { colors } from "@/core/theme/colors";
import { marquerPolicesPretes, stylePolice } from "@/core/theme/polices";
import { AccessProvider } from "@/features/access/AccessProvider";
import { SessionLifecycle } from "@/features/auth/components/SessionLifecycle";
import { NotificationsProvider } from "@/features/notifications/NotificationsProvider";

export default function RootLayout() {
  const [policesChargees, erreurPolices] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });
  if (policesChargees) marquerPolicesPretes();
  // A short wait at the very first opening; if the fonts fail, the system font is used
  if (!policesChargees && !erreurPolices) return null;

  return (
    <AccessProvider>
      <NotificationsProvider>
        <SessionLifecycle />
        <StatusBar style="auto" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.background.DEFAULT },
            headerShadowVisible: false,
            headerTintColor: colors.text.DEFAULT,
            headerTitleStyle: { ...stylePolice("700"), fontSize: taille.sousTitre },
            headerBackButtonDisplayMode: "minimal",
            // Section colour + icon in front of every title (blue sales, purple job site, green follow-up)
            headerTitle: (props) => <TitreEcran>{props.children}</TitreEcran>,
            contentStyle: { backgroundColor: colors.background.DEFAULT },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)/login" options={{ title: "Connexion" }} />
          <Stack.Screen
            name="(auth)/change-password"
            options={{ title: "Changer le mot de passe" }}
          />
          <Stack.Screen
            name="access-denied"
            options={{ title: "Accès refusé", headerBackVisible: false }}
          />
          <Stack.Screen name="+not-found" options={{ title: "Page introuvable" }} />
          <Stack.Screen name="notifications/index" options={{ title: "Notifications" }} />
          <Stack.Screen name="utilisateurs/index" options={{ title: "Utilisateurs" }} />
          <Stack.Screen name="(auth)/forgot-password" />
          <Stack.Screen name="(auth)/verify-reset-code" />
          <Stack.Screen name="(auth)/reset-password" />
        </Stack>
        {/* Short confirmation at the bottom after an action (« Devis envoyé ») */}
        <Annonces />
      </NotificationsProvider>
    </AccessProvider>
  );
}
