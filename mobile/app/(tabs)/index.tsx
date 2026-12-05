import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  StyleSheet,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Plus, RefreshCw, BellOff } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';

import {
  useReminders,
  useDeleteReminder,
  useSendReminderNow,
} from '@/hooks/useReminders';

import { useIntegrations } from '@/hooks/useIntegrations';
import { ReminderCard } from '@/components/ReminderCard';
import { EmptyState } from '@/components/EmptyState';

import type { Reminder } from '@/types';
import type { ListRenderItem } from 'react-native';

export default function DashboardScreen() {
  const router = useRouter();
  const { resolved } = useTheme();
  const isDark = resolved === 'dark';

  const { data, isLoading, isError, refetch } = useReminders();
  const { data: integrations } = useIntegrations();

  const deleteReminder = useDeleteReminder();
  const sendNow = useSendReminderNow();

  const sentRemider = data?.filter(v => v.status === 'SENT') ?? [];
  const reminders = data?.filter(v=>v.status == 'PENDING') ?? [];
  const anyLinked = integrations?.anyLinked ?? false;

  const renderItem: ListRenderItem<Reminder> = ({ item }) => (
    <ReminderCard
      reminder={item}
      onEdit={() =>
        router.push({
          pathname: '/reminder/edit',
          params: { id: item.id },
        })
      }
      onDelete={() =>
        Alert.alert(
          'Delete reminder?',
          'This cannot be undone.',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: () => deleteReminder.mutate(item.id),
            },
          ]
        )
      }
      onSendNow={() =>
        Alert.alert(
          'Send now?',
          'This will send the reminder immediately.',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Send',
              onPress: () => sendNow.mutate(item.id),
            },
          ]
        )
      }
    />
  );

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#0f172a' : '#f8fafc' }]}>
      <View style={{maxHeight: '50%'}}>
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: isDark ? '#f1f5f9' : '#0f172a' }]}>Upcoming</Text>

            <Text style={[styles.subtitle, { color: isDark ? '#94a3b8' : '#64748b' }]}>
              {isLoading
                ? 'Loading...'
                : `${reminders.length} reminder${reminders.length === 1 ? '' : 's'}`}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.fab}
            onPress={() => router.push('/reminder/new')}
            activeOpacity={0.8}
          >
            <Plus size={20} color="#ffffff" />
          </TouchableOpacity>
        </View>

        {!anyLinked && !isLoading && (
          <View style={[styles.banner, { backgroundColor: isDark ? '#78350f' : '#fffbeb' }]}>
            <Text style={[styles.bannerText, { color: isDark ? '#fde047' : '#b45309' }]}>
              No channel linked yet.
            </Text>

            <TouchableOpacity onPress={() => router.push('/integrations')}> 
              <Text style={[styles.bannerLink, { color: isDark ? '#fde047' : '#b45309' }]}>
                Link WhatsApp or Discord
              </Text>
            </TouchableOpacity>

            <Text style={[styles.bannerText, { color: isDark ? '#fde047' : '#b45309' }]}>
              to save reminders.
            </Text>
          </View>
        )}

        <FlatList
          data={reminders}
          renderItem={renderItem}
          keyExtractor={(item: Reminder) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={() => refetch()}
              colors={['#4f46e5']}
            />
          }
          ListEmptyComponent={
            !isLoading && !isError && reminders.length === 0 ? (
              <EmptyState
                Icon={BellOff}
                title="Nothing scheduled"
                description="Create a reminder and it will be delivered on WhatsApp or Discord."
                action={
                  <TouchableOpacity
                    style={styles.emptyAction}
                    onPress={() => router.push('/reminder/new')}
                  >
                    <Text style={styles.emptyActionText}>
                      New reminder
                    </Text>
                  </TouchableOpacity>
                }
              />
            ) : null
          }
          ListFooterComponent={
            isError ? (
              <EmptyState
                Icon={RefreshCw}
                title="Could not load reminders"
                description="Check that the backend is running."
                action={
                  <TouchableOpacity
                    style={styles.emptyAction}
                    onPress={() => refetch()}
                  >
                    <Text style={styles.emptyActionText}>
                      Try again
                    </Text>
                  </TouchableOpacity>
                }
              />
            ) : null
          }
        />
      </View>
      <View style={{maxHeight: '50%', display: sentRemider.length === 0 ? 'none':'contents'}}>
       <View style={[styles.sentHeader]}>
        <View>
          <Text style={[styles.title, { color: isDark ? '#f1f5f9' : '#0f172a' }]}>Sent</Text>

          <Text style={[styles.subtitle, { color: isDark ? '#94a3b8' : '#64748b' }]}>
            {isLoading
              ? 'Loading...'
              : `${sentRemider.length} reminder${sentRemider.length === 1 ? '' : 's'}`}
          </Text>
        </View>
       </View>
        <FlatList
        data={sentRemider}
        renderItem={renderItem}
        keyExtractor={(item: Reminder) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => refetch()}
            colors={['#4f46e5']}
          />
        }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
container: { flex: 1,  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  sentHeader:{
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  sectionName:{
    fontSize: 20,
    fontWeight: '800',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 11,
    marginTop: 2,
  },
  fab: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#4f46e5',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  banner: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 12,
    borderRadius: 12,
  },
  bannerText: {
    fontSize: 11,
    lineHeight: 16,
  },
  bannerLink: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  listContent: {
    paddingHorizontal: 16,
  },
  emptyAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 12,
    backgroundColor: '#4f46e5',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  emptyActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
  },
});
