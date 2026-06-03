import { PlanService } from "@/service/plan.service";
import { useQuery } from "@tanstack/react-query";

export function useGetPlans() {
  return useQuery({
    queryKey: ["plans"],
    queryFn: () => PlanService.getPlans(),
    staleTime: 30_000,
  });
}
