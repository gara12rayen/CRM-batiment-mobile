import { Redirect, Tabs, type Href } from "expo-router";
import { useAccess } from "@/features/access/AccessProvider";
import type { MenuId } from "@/features/access/access.types";
import { Loading } from "@/shared/components/Loading";
import { BoutonNotifications } from "@/features/notifications/components/BoutonNotifications";
import { FileEnvoiDemarreur } from "@/core/offline/FileEnvoiDemarreur";
import { colors } from "@/core/theme/colors";
import { stylePolice } from "@/core/theme/polices";
import { BarreOnglets } from "@/shared/ui/BarreOnglets";

/** Tabs in display order; the role decides which ones show (profile.tabs). */
const ONGLETS: { name: string; titre: string; menu: MenuId; href: string }[] = [
  { name: "index", titre: "Accueil", menu: "home", href: "/(tabs)" },
  { name: "prospects", titre: "Demandes", menu: "demandes", href: "/(tabs)/prospects" },
  { name: "devis", titre: "Devis", menu: "devis", href: "/(tabs)/devis" },
  { name: "chantiers", titre: "Chantiers", menu: "chantiers", href: "/(tabs)/chantiers" },
  { name: "clients", titre: "Clients", menu: "clients", href: "/(tabs)/clients" },
  { name: "factures", titre: "Factures", menu: "factures", href: "/(tabs)/factures" },
  { name: "sav", titre: "SAV", menu: "sav", href: "/(tabs)/sav" },
  { name: "catalogue", titre: "Catalogue", menu: "catalogue", href: "/(tabs)/catalogue" },
  { name: "planning", titre: "Planning", menu: "planning", href: "/(tabs)/planning" },
  { name: "validation", titre: "Validation", menu: "validation", href: "/(tabs)/validation" },
  { name: "heures", titre: "Heures", menu: "heures", href: "/(tabs)/heures" },
  { name: "photos", titre: "Photos", menu: "photos", href: "/(tabs)/photos" },
  { name: "profile", titre: "Profil", menu: "profile", href: "/(tabs)/profile" },
];

export default function TabsLayout() {
  const { ready, user, profile } = useAccess();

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
  const visibles = ONGLETS.filter((o) => visible.has(o.menu)).map((o) => o.name);

  return (
    <>
      {/* Field items kept without network are sent again here (signed-in users only) */}
      <FileEnvoiDemarreur />
      <Tabs
        tabBar={(props) => <BarreOnglets {...props} visibles={visibles} />}
        screenOptions={{
          headerShown: true,
          headerRight: () => <BoutonNotifications />,
          headerStyle: { backgroundColor: colors.background.DEFAULT },
          headerShadowVisible: false,
          headerTitleStyle: { ...stylePolice("700"), fontSize: 18 },
          sceneStyle: { backgroundColor: colors.background.DEFAULT },
        }}
      >
        {ONGLETS.map((o) => (
          <Tabs.Screen
            key={o.name}
            name={o.name}
            options={{ title: o.titre, href: visible.has(o.menu) ? (o.href as Href) : null }}
          />
        ))}
        {/* Sous-traitant portal: shown inside « Accueil », never as its own tab */}
        <Tabs.Screen name="portail" options={{ title: "Portail", href: null }} />
      </Tabs>
    </>
  );
}
