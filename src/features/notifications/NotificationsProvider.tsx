import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AppState, Platform } from "react-native";
import { useRouter, type Href } from "expo-router";
import * as Notifications from "expo-notifications";
import { useAccess } from "@/features/access/AccessProvider";
import { AutorisationNotificationsModal } from "./components/AutorisationNotificationsModal";
import { cibleNotification, type LienNotification } from "./models/Notification";
import {
  compterNonLues,
  listerNotifications,
  marquerPlusieursLues,
} from "./services/notifications.service";
import {
  activerPush,
  doitProposerAutorisation,
  inscrireAppareil,
  reporterAutorisation,
} from "./services/push.service";

type NotificationsContextValue = {
  /** Unread count shown on the bell */
  nonLues: number;
  rafraichir: () => Promise<void>;
  /** After a « read » action, the screen gives the new count (no extra call) */
  definirNonLues: (n: number) => void;
  /** Opens the screen of a notification (web link translated for the phone, or its type) */
  ouvrirLien: (n: LienNotification) => boolean;
};

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

/** The counter is refreshed when the app comes back, on each push received, and every minute. */
const RAFRAICHISSEMENT_MS = 60_000;

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { ready, user, profile, has } = useAccess();
  const connecte = ready && !!user && profile.canUseApp;
  const [nonLues, setNonLues] = useState(0);
  const [proposer, setProposer] = useState(false);
  const [activation, setActivation] = useState(false);
  /** Push tapped while the session was not ready yet (cold start): opened afterwards */
  const reponseEnAttente = useRef<LienNotification | undefined>(undefined);
  const derniereReponse = useRef<string | null>(null);

  const rafraichir = useCallback(async () => {
    if (!connecte) return;
    try {
      setNonLues(await compterNonLues());
    } catch {
      // network: keep the last value
    }
  }, [connecte]);

  const ouvrirLien = useCallback(
    (n: LienNotification) => {
      const cible = cibleNotification(n, has, user?.role);
      if (!cible) return false;
      router.push({ pathname: cible.pathname, params: cible.params } as unknown as Href);
      return true;
    },
    [has, router, user?.role],
  );

  /** Push tapped: open its screen, then mark the matching notifications as read. */
  const traiterReponse = useCallback(
    async (n: LienNotification) => {
      if (!ouvrirLien(n)) router.push("/notifications" as Href);
      const lien = n.lien;
      if (!lien) return;
      try {
        const page = await listerNotifications(1, 30);
        const ids = page.data.filter((n) => !n.lueAt && n.lien === lien).map((n) => n.id);
        if (ids.length) await marquerPlusieursLues(ids);
      } finally {
        void rafraichir();
      }
    },
    [ouvrirLien, rafraichir, router],
  );

  const lienDeReponse = (r: Notifications.NotificationResponse): LienNotification => {
    const data = r.notification.request.content.data as
      | { lien?: string | null; type?: string | null }
      | undefined;
    return { lien: data?.lien ?? null, type: data?.type ?? null };
  };

  // Logged in: counter + phone registration (or our explanation, once)
  useEffect(() => {
    if (!connecte) {
      setNonLues(0);
      setProposer(false);
      return;
    }
    void rafraichir();
    void (async () => {
      if (await doitProposerAutorisation()) setProposer(true);
      else void inscrireAppareil();
    })();
    if (reponseEnAttente.current !== undefined) {
      const n = reponseEnAttente.current;
      reponseEnAttente.current = undefined;
      void traiterReponse(n);
    }
  }, [connecte, rafraichir, traiterReponse]);

  // App back in front + every minute while open
  useEffect(() => {
    if (!connecte) return;
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") void rafraichir();
    });
    const t = setInterval(() => {
      if (AppState.currentState === "active") void rafraichir();
    }, RAFRAICHISSEMENT_MS);
    return () => {
      sub.remove();
      clearInterval(t);
    };
  }, [connecte, rafraichir]);

  // Push received (app open) and push tapped (app open, in background or closed)
  useEffect(() => {
    if (Platform.OS === "web") return; // no push in the browser
    const recue = Notifications.addNotificationReceivedListener(() => void rafraichir());
    const touchee = Notifications.addNotificationResponseReceivedListener((r) => {
      const id = r.notification.request.identifier;
      if (derniereReponse.current === id) return;
      derniereReponse.current = id;
      if (connecte) void traiterReponse(lienDeReponse(r));
      else reponseEnAttente.current = lienDeReponse(r);
    });
    void Notifications.getLastNotificationResponseAsync()
      .then((r) => {
        if (!r || derniereReponse.current === r.notification.request.identifier) return;
        derniereReponse.current = r.notification.request.identifier;
        if (connecte) void traiterReponse(lienDeReponse(r));
        else reponseEnAttente.current = lienDeReponse(r);
      })
      .catch(() => undefined);
    return () => {
      recue.remove();
      touchee.remove();
    };
  }, [connecte, rafraichir, traiterReponse]);

  const value = useMemo<NotificationsContextValue>(
    () => ({ nonLues, rafraichir, definirNonLues: setNonLues, ouvrirLien }),
    [nonLues, ouvrirLien, rafraichir],
  );

  return (
    <NotificationsContext.Provider value={value}>
      {children}
      <AutorisationNotificationsModal
        visible={proposer}
        enCours={activation}
        onActiver={() => {
          setActivation(true);
          void activerPush().finally(() => {
            setActivation(false);
            setProposer(false);
          });
        }}
        onPlusTard={() => {
          setProposer(false);
          void reporterAutorisation();
        }}
      />
    </NotificationsContext.Provider>
  );
}

export function useNotifications(): NotificationsContextValue {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error("useNotifications doit être utilisé dans NotificationsProvider.");
  return ctx;
}
