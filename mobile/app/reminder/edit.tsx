import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useReminders } from '@/hooks/useReminders';
import { useIntegrations } from '@/hooks/useIntegrations';
import { ReminderForm } from '@/components/ReminderForm';
import { useTheme } from '@/hooks/useTheme';

export default function EditReminderScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data } = useReminders();
  const { data: integrations } = useIntegrations();
  const { resolved } = useTheme();
   const isDark = resolved === 'dark';

  const reminder = data?.find((r) => r.id === id);

  if (!reminder) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Reminder not found</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container,{paddingTop:35, backgroundColor: isDark ? '#0f172a' : '#f8fafc'}]}>
      <ReminderForm
      reminder={reminder}
      integrations={integrations ?? null}
      onClose={() => router.back()}
      onSaved={() => router.back()}
      onGoToIntegrations={() => router.push('integrations')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  text: { fontSize: 16, color: '#64748b' },
});