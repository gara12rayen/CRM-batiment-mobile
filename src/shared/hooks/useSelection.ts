import { useCallback, useState } from "react";

/** Several items chosen in a list (validate several hours or photos at once). */
export function useSelection() {
  const [ids, setIds] = useState<Set<number>>(new Set());

  const basculer = useCallback(
    (id: number) =>
      setIds((s) => {
        const copie = new Set(s);
        if (copie.has(id)) copie.delete(id);
        else copie.add(id);
        return copie;
      }),
    [],
  );

  return {
    ids: [...ids],
    nombre: ids.size,
    estChoisi: (id: number) => ids.has(id),
    basculer,
    /** All of them, or none when all are already chosen */
    toutBasculer: (tous: number[]) =>
      setIds((s) => (tous.length && tous.every((id) => s.has(id)) ? new Set() : new Set(tous))),
    vider: () => setIds(new Set()),
  };
}
