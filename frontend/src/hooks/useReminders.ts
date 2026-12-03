import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/apiClient';
import type { Reminder, ReminderInput, UpdateReminderInput } from '../types';

export const remindersKey = ['reminders'] as const;

export function useReminders() {
  return useQuery({
    queryKey: remindersKey,
    queryFn: api.listReminders,
    // A popup reopen is the natural refresh trigger.
    refetchOnWindowFocus: true,
  });
}

export function useCreateReminder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ReminderInput) => api.createReminder(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: remindersKey }),
  });
}

export function useUpdateReminder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateReminderInput }) =>
      api.updateReminder(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: remindersKey }),
  });
}

/** Optimistic delete: the card disappears immediately, rolls back on failure. */
export function useDeleteReminder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteReminder(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: remindersKey });
      const previous = queryClient.getQueryData<Reminder[]>(remindersKey);
      queryClient.setQueryData<Reminder[]>(remindersKey, (current) =>
        current ? current.filter((reminder) => reminder.id !== id) : [],
      );
      return { previous };
    },
    onError: (_error, _id, context) => {
      if (context?.previous) {
        queryClient.setQueryData(remindersKey, context.previous);
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: remindersKey }),
  });
}

export function useSendReminderNow() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.sendReminderNow(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: remindersKey }),
  });
}