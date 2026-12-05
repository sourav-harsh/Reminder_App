import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useIntegrations } from '@/hooks/useIntegrations';
import { ReminderForm } from '@/components/ReminderForm';
import { useTheme } from '@/hooks/useTheme';

export default function NewReminderScreen() {
  const router = useRouter();
  const { data: integrations } = useIntegrations();
   const { resolved } = useTheme();
     const isDark = resolved === 'dark';

  return (
      <View style={[styles.container,{paddingTop:35, backgroundColor: isDark ? '#0f172a' : '#f8fafc'}]}>
      <ReminderForm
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