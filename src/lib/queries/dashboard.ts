import { useQuery } from '@tanstack/react-query';
import { api, DateRange } from '../tauri-api';

export const dashboardKeys = {
  all: ['dashboard'] as const,
  month: (month: number, year: number) => [...dashboardKeys.all, month, year] as const,
};

export const reportKeys = {
  all: ['reports'] as const,
  range: (range: DateRange) => [...reportKeys.all, range] as const,
};

export function useDashboard(month: number, year: number) {
  return useQuery({
    queryKey: dashboardKeys.month(month, year),
    queryFn: () => api.getDashboard(month, year),
  });
}

export function useReport(range: DateRange) {
  return useQuery({
    queryKey: reportKeys.range(range),
    queryFn: () => api.getReport(range),
    enabled: !!range.dateFrom && !!range.dateTo,
  });
}
