import { useCallback, useEffect, useState } from "react";
import { getTickets } from "./sav.service";
import { Ticket, TicketStatut } from "./types";

export function useSavViewModel() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [filtre, setFiltre] = useState<TicketStatut | "TOUS">("TOUS");
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(async () => {
    setIsLoading(true);
    setTickets(await getTickets());
    setIsLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const liste = filtre === "TOUS" ? tickets : tickets.filter((t) => t.statut === filtre);

  return { liste, filtre, setFiltre, isLoading, reload: load };
}