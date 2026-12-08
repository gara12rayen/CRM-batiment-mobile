import { useCallback, useEffect, useState } from "react";

import {
  getMissions,
  updateMissionStatus,
} from "../services/missionsService";

import type {
  Mission,
  MissionActionStatus,
} from "../models/Mission";

export function useMissions() {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMissions = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const data = await getMissions();
      setMissions(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de charger les missions.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const changeMissionStatus = useCallback(
    async (
      missionId: number,
      status: MissionActionStatus,
      refusalReason?: string,
    ) => {
      try {
        setError(null);

        const updatedMissions = await updateMissionStatus(
          missionId,
          status,
          refusalReason,
        );

        setMissions(updatedMissions);
        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible de modifier la mission.",
        );

        return false;
      }
    },
    [],
  );

  useEffect(() => {
    loadMissions();
  }, [loadMissions]);

  return {
    missions,
    isLoading,
    error,
    loadMissions,
    changeMissionStatus,
  };
}