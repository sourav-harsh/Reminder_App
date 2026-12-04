import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useIntegrations } from '@/hooks/useIntegrations';
import { ReminderForm } from '@/components/ReminderForm';

export default function NewReminderScreen() {
  const router = useRouter();
  const { data: integrations } = useIntegrations();

  return (
    <ReminderForm
      integrations={integrations ?? null}
      onClose={() => router.back()}
      onSaved={() => router.back()}
      onGoToIntegrations={() => router.push('integrations')}
    />
  );
}