import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useReminders } from '@/hooks/useReminders';
import { useIntegrations } from '@/hooks/useIntegrations';
import { ReminderForm } from '@/components/ReminderForm';

export default function EditReminderScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data } = useReminders();
  const { data: integrations } = useIntegrations();

  const reminder = data?.find((r) => r.id === id);

  if (!reminder) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Reminder not found</Text>
      </View>
    );
  }

  return (
    <ReminderForm
      reminder={reminder}
      integrations={integrations ?? null}
      onClose={() => router.back()}
      onSaved={() => router.back()}
      onGoToIntegrations={() => router.push('integrations')}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8fafc' },
  text: { fontSize: 16, color: '#64748b' },
});