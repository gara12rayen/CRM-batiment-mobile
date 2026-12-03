import { useState } from "react";
import { taille } from "@/core/theme/taille";
import { Redirect, Tabs, router, useSegments, type Href } from "expo-router";
import { useAccess } from "@/features/access/AccessProvider";
import { Loading } from "@/shared/components/Loading";
import { FileEnvoiDemarreur } from "@/core/offline/FileEnvoiDemarreur";
import { colors } from "@/core/theme/colors";
import { stylePolice } from "@/core/theme/polices";
import { MenuLateral } from "@/shared/ui/MenuLateral";
import { EnTeteOnglet } from "@/shared/ui/EnTeteOnglet";
import { jourEnToutesLettres, salutation } from "@/shared/utils/dates";
import { logout } from "@/features/auth/services/logoutService";
import { confirmer } from "@/shared/utils/dialogues";
import { RUBRIQUES } from "@/shared/ui/rubriques";

/**
 * Sections of the role: nothing at the bottom, ☰ in the header opens the left menu with every
 * section grouped by trade. The role decides which sections show.
 */
export default function TabsLayout() {
  const { ready, user, profile } = useAccess();
  const segments = useSegments() as string[];
  const [menuOuvert, setMenuOuvert] = useState(false);

  if (!ready) {
    return <Loading />;
  }

  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  if (!profile.canUseApp) {
    return <Redirect href={`/access-denied?code=${profile.denyCode ?? "ROLE_WEB_ONLY"}` as Href} />;
  }

  const visible = new Set(profile.tabs.map((tab) => tab.id));
  const visibles = RUBRIQUES.filter((r) => visible.has(r.menu));
  // « /(tabs) » alone is the home tab; the portal is shown inside it
  const segment = segments[0] === "(tabs)" ? (segments[1] ?? "index") : null;
  const courante = segment === "portail" ? "index" : segment;

  return (
    <>
      {/* Field items kept without network are sent again here (signed-in users only) */}
      <FileEnvoiDemarreur />
      <Tabs
        // No bar at the bottom: the page scrolls alone, the sections are in the ☰ menu (header)
        tabBar={() => null}
        screenOptions={{
          headerShown: true,
          // Big title on the page, bell on the right; the home screen greets with the date
          header: ({ route, options }) =>
            route.name === "index" ? (
              <EnTeteOnglet
                surTitre={jourEnToutesLettres(new Date())}
                titre={`${salutation(new Date())} ${user.prenom}`.trim()}
                onMenu={() => setMenuOuvert(true)}
              />
            ) : (
              <EnTeteOnglet
                titre={String(options.title ?? route.name)}
                onMenu={() => setMenuOuvert(true)}
              />
            ),
          headerStyle: { backgroundColor: colors.background.DEFAULT },
          headerShadowVisible: false,
          headerTitleStyle: { ...stylePolice("700"), fontSize: taille.sousTitre },
          sceneStyle: { backgroundColor: colors.background.DEFAULT },
        }}
      >
        {RUBRIQUES.map((r) => (
          <Tabs.Screen
            key={r.name}
            name={r.name}
            options={{ title: r.titre, href: visible.has(r.menu) ? (r.href as Href) : null }}
          />
        ))}
        {/* Sous-traitant portal: shown inside « Accueil », never as its own tab */}
        <Tabs.Screen name="portail" options={{ title: "Portail", href: null }} />
      </Tabs>
      <MenuLateral
        ouvert={menuOuvert}
        onFermer={() => setMenuOuvert(false)}
        rubriques={visibles}
        courante={courante}
        onOuvrir={(r) => router.navigate(r.href as Href)}
        onDeconnexion={() =>
          confirmer({
            titre: "Déconnexion",
            message: "Voulez-vous vraiment vous déconnecter ?",
            libelle: "Se déconnecter",
            danger: true,
            onConfirmer: () => void logout().finally(() => router.replace("/(auth)/login" as Href)),
          })
        }
        utilisateur={user}
      />
    </>
  );
}
