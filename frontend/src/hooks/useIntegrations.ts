import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/apiClient';

export const integrationsKey = ['integrations'] as const;
export const metaKey = ['meta'] as const;

export function useIntegrations() {
  return useQuery({
    queryKey: integrationsKey,
    queryFn: api.getIntegrations,
    refetchOnWindowFocus: true,
  });
}

export function useMeta() {
  return useQuery({
    queryKey: metaKey,
    queryFn: api.getMeta,
    staleTime: 5 * 60_000,
  });
}

export function useRefreshWhatsappQr() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.refreshWhatsappQr,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: integrationsKey }),
  });
}

export function useDisconnectWhatsapp() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.disconnectWhatsapp,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: integrationsKey }),
  });
}

export function useSaveDiscord() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ webhookUrl, channelLabel }: { webhookUrl: string; channelLabel: string }) =>
      api.saveDiscord(webhookUrl, channelLabel),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: integrationsKey }),
  });
}

export function useTestDiscord() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.testDiscord,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: integrationsKey }),
  });
}

export function useDisconnectDiscord() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.disconnectDiscord,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: integrationsKey }),
  });
}