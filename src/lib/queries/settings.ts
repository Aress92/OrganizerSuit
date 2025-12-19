import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../tauri-api';

export const settingsKeys = {
  all: ['settings'] as const,
  setting: (key: string) => [...settingsKeys.all, key] as const,
};

export function useSetting<T>(key: string) {
  return useQuery({
    queryKey: settingsKeys.setting(key),
    queryFn: () => api.getSetting<T>(key),
  });
}

export function useAllSettings() {
  return useQuery({
    queryKey: settingsKeys.all,
    queryFn: () => api.getAllSettings(),
  });
}

export function useSetSetting() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: <T>({ key, value }: { key: string; value: T }) =>
      api.setSetting(key, value),
    onSuccess: (_, { key }) => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.setting(key) });
      queryClient.invalidateQueries({ queryKey: settingsKeys.all });
    },
  });
}
