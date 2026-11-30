import { useCallback, useMemo, useState } from "react";
import { useFocusEffect } from "expo-router";
import { ApiError } from "@/core/api/api-client";
import { useNotifications } from "../NotificationsProvider";
import { estLue, type AppNotification } from "../models/Notification";
import {
  listerNotifications,
  marquerLue,
  marquerPlusieursLues,
  toutMarquerLu,
} from "../services/notifications.service";

const PAR_PAGE = 30;

const messageErreur = (e: unknown, defaut: string) => (e instanceof ApiError ? e.message : defaut);

/** List (unread first), selection, « read » marks, opening the linked screen. */
export function useNotificationsViewModel() {
  const { rafraichir, definirNonLues, ouvrirLien } = useNotifications();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [chargement, setChargement] = useState(true);
  const [rafraichissement, setRafraichissement] = useState(false);
  const [suite, setSuite] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [selection, setSelection] = useState<Set<number>>(new Set());
  const [action, setAction] = useState(false);

  const charger = useCallback(async () => {
    setErreur(null);
    try {
      const res = await listerNotifications(1, PAR_PAGE);
      setItems(res.data);
      setPage(1);
      setTotalPages(res.meta.totalPages);
      void rafraichir();
    } catch (e) {
      setErreur(messageErreur(e, "Impossible de charger les notifications."));
    } finally {
      setChargement(false);
      setRafraichissement(false);
    }
  }, [rafraichir]);

  useFocusEffect(
    useCallback(() => {
      void charger();
    }, [charger]),
  );

  const effacerInfo = useCallback(() => setInfo(null), []);

  const actualiser = () => {
    setRafraichissement(true);
    void charger();
  };

  const chargerSuite = async () => {
    if (suite || chargement || page >= totalPages) return;
    setSuite(true);
    try {
      const res = await listerNotifications(page + 1, PAR_PAGE);
      setItems((prev) => {
        const connus = new Set(prev.map((n) => n.id));
        return [...prev, ...res.data.filter((n) => !connus.has(n.id))];
      });
      setPage(res.meta.page);
      setTotalPages(res.meta.totalPages);
    } catch (e) {
      setErreur(messageErreur(e, "Impossible de charger la suite."));
    } finally {
      setSuite(false);
    }
  };

  const nonLues = useMemo(() => items.filter((n) => !estLue(n)), [items]);
  const lues = useMemo(() => items.filter(estLue), [items]);

  const marquerLocalement = (ids: number[]) => {
    const maintenant = new Date().toISOString();
    const set = new Set(ids);
    setItems((prev) =>
      prev.map((n) => (set.has(n.id) && !n.lueAt ? { ...n, lueAt: maintenant } : n)),
    );
  };

  // ── selection (long press) ──
  const modeSelection = selection.size > 0;
  const basculer = (id: number) =>
    setSelection((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const toutSelectionner = () => setSelection(new Set(nonLues.map((n) => n.id)));
  const annulerSelection = () => setSelection(new Set());

  // ── actions ──
  const lireUne = async (n: AppNotification) => {
    if (estLue(n)) return;
    marquerLocalement([n.id]);
    try {
      definirNonLues(await marquerLue(n.id));
    } catch (e) {
      setErreur(messageErreur(e, "La notification n’a pas pu être marquée comme lue."));
      void charger();
    }
  };

  const lireSelection = async () => {
    const ids = [...selection].filter((id) => nonLues.some((n) => n.id === id));
    if (!ids.length) {
      annulerSelection();
      return;
    }
    setAction(true);
    setErreur(null);
    try {
      const echecs = await marquerPlusieursLues(ids);
      marquerLocalement(ids.filter((id) => !echecs.includes(id)));
      setInfo(
        echecs.length
          ? `${ids.length - echecs.length} marquée(s) comme lue(s), ${echecs.length} en échec.`
          : `${ids.length} notification${ids.length > 1 ? "s" : ""} marquée${ids.length > 1 ? "s" : ""} comme lue${ids.length > 1 ? "s" : ""}.`,
      );
      annulerSelection();
      void rafraichir();
    } finally {
      setAction(false);
    }
  };

  const toutLire = async () => {
    setAction(true);
    setErreur(null);
    try {
      await toutMarquerLu();
      marquerLocalement(nonLues.map((n) => n.id));
      definirNonLues(0);
      setInfo("Toutes les notifications sont lues.");
      annulerSelection();
    } catch (e) {
      setErreur(messageErreur(e, "Impossible de tout marquer comme lu."));
    } finally {
      setAction(false);
    }
  };

  /** Tap: in selection mode toggles; otherwise marks read and opens the linked screen. */
  const toucher = (n: AppNotification) => {
    if (modeSelection) {
      if (!estLue(n)) basculer(n.id);
      return;
    }
    void lireUne(n);
    if (!ouvrirLien(n)) {
      setInfo(n.lien ? "Cet élément s’ouvre sur la version web." : null);
    }
  };

  const appuiLong = (n: AppNotification) => {
    if (!estLue(n)) basculer(n.id);
  };

  return {
    nonLues,
    lues,
    chargement,
    rafraichissement,
    suite,
    erreur,
    info,
    effacerInfo,
    action,
    selection,
    modeSelection,
    actualiser,
    chargerSuite,
    toucher,
    appuiLong,
    toutSelectionner,
    annulerSelection,
    lireSelection,
    toutLire,
    lireUne,
  };
}
