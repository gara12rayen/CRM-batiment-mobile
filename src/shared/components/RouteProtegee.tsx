import type { ReactNode } from "react";
import { Redirect, Stack, type Href } from "expo-router";
import { useAccess } from "@/features/access/AccessProvider";
import type { UserRole } from "@/features/auth/models/auth.types";
import { Loading } from "@/shared/components/Loading";

type Props = {
  titre: string;
  autorise: (role: UserRole) => boolean;
  /** Kept for the callers; the « Accès refusé » screen of main gives the message now */
  refus: string;
  children: ReactNode;
};

/**
 * Screen title + role check. Same behaviour as AccessGate (main): no session -> login,
 * role without mobile access -> « Accès refusé » (web only), role outside the screen ->
 * « Accès refusé » (MODULE_FORBIDDEN). The fine rule by role stays in permissions.ts.
 */
export function RouteProtegee({ titre, autorise, children }: Props) {
  const { ready, user, profile } = useAccess();
  if (!ready) return <Loading />;
  if (!user) return <Redirect href="/(auth)/login" />;
  if (!profile.canUseApp) {
    return <Redirect href={`/access-denied?code=${profile.denyCode ?? "ROLE_WEB_ONLY"}` as Href} />;
  }
  if (!autorise(user.role)) {
    return <Redirect href={"/access-denied?code=MODULE_FORBIDDEN" as Href} />;
  }
  return (
    <>
      <Stack.Screen options={{ title: titre }} />
      {children}
    </>
  );
}
