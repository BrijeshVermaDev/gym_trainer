import { apiRequest } from "@/lib/api";
import { PlanResponse } from "@/types/plan";

export const PlanService = {
  getPlans: () =>
    apiRequest<PlanResponse[]>(`/plan`, {
      method: "GET",
    }),
};
