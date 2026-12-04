import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Pencil, Send, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { useTheme } from '@/hooks/useTheme';
import { dayBadge, formatTime, hostOf, relativeLabel, urgencyOf, type Urgency } from '@/lib/date';
import type { Reminder } from '@/types';
import { ChannelChip } from './ChannelChip';

const LIGHT_BADGE_TONES: Record<Urgency, { badge: { backgroundColor: string }; text: { color: string } }> = {
  overdue: { badge: { backgroundColor: '#fff1f2' }, text: { color: '#be123c' } },
  today: { badge: { backgroundColor: '#fffbeb' }, text: { color: '#b45309' } },
  tomorrow: { badge: { backgroundColor: '#eef2ff' }, text: { color: '#4f46e5' } },
  soon: { badge: { backgroundColor: '#f0f9ff' }, text: { color: '#0369a1' } },
  later: { badge: { backgroundColor: '#f1f5f9' }, text: { color: '#64748b' } },
};

const DARK_BADGE_TONES: Record<Urgency, { badge: { backgroundColor: string }; text: { color: string } }> = {
  overdue: { badge: { backgroundColor: '#7f1d1d' }, text: { color: '#fca5a5' } },
  today: { badge: { backgroundColor: '#78350f' }, text: { color: '#fde047' } },
  tomorrow: { badge: { backgroundColor: '#312e81' }, text: { color: '#a5b4fc' } },
  soon: { badge: { backgroundColor: '#1e3a5f' }, text: { color: '#7dd3fc' } },
  later: { badge: { backgroundColor: '#1e293b' }, text: { color: '#94a3b8' } },
};

const LIGHT_STATUS_TONES: Record<string, string> = {
  SENT: '#047857',
  FAILED: '#be123c',
  PENDING: '#64748b',
  ARCHIVED: '#64748b',
};

const DARK_STATUS_TONES: Record<string, string> = {
  SENT: '#6ee7b7',
  FAILED: '#fca5a5',
  PENDING: '#94a3b8',
  ARCHIVED: '#94a3b8',
};

interface ReminderCardProps {
  reminder: Reminder;
  onEdit: () => void;
  onDelete: () => void;
  onSendNow: () => void;
}

export function ReminderCard({ reminder, onEdit, onDelete, onSendNow }: ReminderCardProps) {
  const { resolved } = useTheme();
  const isDark = resolved === 'dark';
  const [confirming, setConfirming] = useState(false);
  const badge = dayBadge(reminder.reminderDate);
  const urgency = urgencyOf(reminder.reminderDate);
  const host = hostOf(reminder.metadata?.url);
  const note = typeof reminder.metadata?.note === 'string' ? reminder.metadata.note : '';
  const tags = Array.isArray(reminder.metadata?.tags) ? (reminder.metadata.tags as unknown[]) : [];

  const badgeTones = isDark ? DARK_BADGE_TONES : LIGHT_BADGE_TONES;
  const statusTones = isDark ? DARK_STATUS_TONES : LIGHT_STATUS_TONES;

  return (
    <View style={[styles.card, { backgroundColor: isDark ? '#1e293b' : '#ffffff', borderColor: isDark ? '#334155' : '#e2e8f0' }]}>
      <View style={styles.row}>
        <View style={[styles.badge, badgeTones[urgency].badge]}>
          <Text style={[styles.badgeDay, badgeTones[urgency].text]}>{badge.day}</Text>
          <Text style={[styles.badgeMonth, badgeTones[urgency].text]}>{badge.month}</Text>
        </View>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={[styles.title, { color: isDark ? '#f1f5f9' : '#0f172a' }]} numberOfLines={1}>{reminder.title}</Text>

            {confirming ? (
              <View style={styles.confirmRow}>
                <TouchableOpacity style={[styles.confirmYes, { backgroundColor: '#be123c' }]} onPress={onDelete} activeOpacity={0.8}>
                  <Text style={styles.confirmText}>Delete</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.confirmNo, { backgroundColor: isDark ? '#334155' : '#f1f5f9' }]} onPress={() => setConfirming(false)} activeOpacity={0.8}>
                  <Text style={[styles.confirmNoText, { color: isDark ? '#94a3b8' : '#64748b' }]}>No</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.actionRow}>
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: 'transparent' }]} onPress={onSendNow} activeOpacity={0.8} accessibilityLabel="Send now">
                  <Send size={16} color={isDark ? '#94a3b8' : '#64748b'} />
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: 'transparent' }]} onPress={onEdit} activeOpacity={0.8} accessibilityLabel="Edit">
                  <Pencil size={16} color={isDark ? '#94a3b8' : '#64748b'} />
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: 'transparent' }]} onPress={() => setConfirming(true)} activeOpacity={0.8} accessibilityLabel="Delete">
                  <Trash2 size={16} color={isDark ? '#fca5a5' : '#be123c'} />
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View style={styles.metaRow}>
            <Text style={[styles.metaText, { color: statusTones[reminder.status] }]}>
              {relativeLabel(reminder.reminderDate)}
            </Text>
            <Text style={[styles.metaDot, { color: isDark ? '#475569' : '#cbd5e1' }]}>·</Text>
            <Text style={[styles.metaText, { color: isDark ? '#94a3b8' : '#64748b' }]}>{formatTime(reminder.reminderTime)}</Text>
            {reminder.status !== 'PENDING' && (
              <>
                <Text style={[styles.metaDot, { color: isDark ? '#475569' : '#cbd5e1' }]}>·</Text>
                <Text style={[styles.metaText, { color: statusTones[reminder.status] }]}>
                  {reminder.status === 'SENT' ? 'Sent' : 'Failed'}
                </Text>
              </>
            )}
          </View>

          {(host || note || tags.length > 0) && (
            <View style={styles.tagsRow}>
              {host && (
                <View style={[styles.tag, { backgroundColor: isDark ? '#334155' : '#f1f5f9' }]}>
                  <Text style={[styles.tagText, { color: isDark ? '#94a3b8' : '#64748b' }]}>{host}</Text>
                </View>
              )}
              {note && (
                <View style={[styles.tag, { backgroundColor: isDark ? '#334155' : '#f1f5f9' }]}>
                  <Text style={[styles.tagText, { color: isDark ? '#94a3b8' : '#64748b' }]} numberOfLines={1}>{note}</Text>
                </View>
              )}
              {tags.slice(0, 2).map((tag) => (
                <View key={String(tag)} style={[styles.tagAccent, { backgroundColor: isDark ? '#312e81' : '#eef2ff' }]}>
                  <Text style={[styles.tagAccentText, { color: isDark ? '#a5b4fc' : '#4f46e5' }]}>#{String(tag)}</Text>
                </View>
              ))}
            </View>
          )}

          <View style={styles.chipsRow}>
            {reminder.channels.map((channel) => (
              <ChannelChip key={channel} channel={channel} muted={reminder.status !== 'PENDING'} />
            ))}
            {reminder.status === 'FAILED' && reminder.lastError && (
              <Text style={[styles.errorText, { color: statusTones.FAILED }]} numberOfLines={1}>{reminder.lastError}</Text>
            )}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  badge: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeDay: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 16,
  },
  badgeMonth: {
    fontSize: 8,
    fontWeight: '600',
    lineHeight: 10,
    marginTop: 2,
  },
  content: {
    flex: 1,
    minWidth: 0,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 4,
  },
  actionBtn: {
    padding: 4,
  },
  confirmRow: {
    flexDirection: 'row',
    gap: 6,
  },
  confirmYes: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  confirmNo: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  confirmText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#ffffff',
  },
  confirmNoText: {
    fontSize: 10,
    fontWeight: '600',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 4,
  },
  metaText: {
    fontSize: 10,
  },
  metaDot: {
    fontSize: 10,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 6,
  },
  tag: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    maxWidth: '60%',
  },
  tagText: {
    fontSize: 9,
  },
  tagAccent: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tagAccentText: {
    fontSize: 9,
    fontWeight: '600',
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  errorText: {
    fontSize: 9,
  },
});
