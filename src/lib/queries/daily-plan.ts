import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, DailyPlanItemDto } from '../tauri-api';

export const dailyPlanKeys = {
  all: ['dailyPlans'] as const,
  details: () => [...dailyPlanKeys.all, 'detail'] as const,
  detail: (date: string) => [...dailyPlanKeys.details(), date] as const,
};

export function useDailyPlan(date: string) {
  return useQuery({
    queryKey: dailyPlanKeys.detail(date),
    queryFn: () => api.getDailyPlan(date),
    enabled: !!date,
  });
}

export function useSaveDailyPlan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      date,
      summary,
      items,
    }: {
      date: string;
      summary: string | null;
      items: DailyPlanItemDto[];
    }) => api.saveDailyPlan(date, summary, items),
    onSuccess: (_, { date }) => {
      queryClient.invalidateQueries({ queryKey: dailyPlanKeys.detail(date) });
    },
  });
}

export function useUpdatePlanItemDone() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ itemId, done }: { itemId: string; done: boolean }) =>
      api.updatePlanItemDone(itemId, done),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dailyPlanKeys.all });
    },
  });
}
