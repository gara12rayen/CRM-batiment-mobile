import { apiRequest } from "@/core/api/api-client";
import { apiEndpoints } from "@/core/api/api-endpoints";
import type { PlanningReponse } from "../models/Planning";

/** Days « 2026-11-30 » included at both ends (the API: 45 days at most). */
export const getPlanning = (du: string, au: string) =>
  apiRequest<PlanningReponse>(`${apiEndpoints.planning}?du=${du}&au=${au}`);
