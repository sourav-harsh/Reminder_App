import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import type { IntegrationStatus } from '@/types';

const LABELS: Record<IntegrationStatus, string> = {
  CONNECTED: 'Linked',
  QR_PENDING: 'Scan to link',
  EXPIRED: 'QR expired',
  ERROR: 'Needs attention',
  DISCONNECTED: 'Not linked',
};

const LIGHT_TONES: Record<IntegrationStatus, { bg: string; text: string; dot: string }> = {
  CONNECTED: { bg: '#ecfdf5', text: '#047857', dot: '#047857' },
  QR_PENDING: { bg: '#fffbeb', text: '#b45309', dot: '#b45309' },
  EXPIRED: { bg: '#fffbeb', text: '#b45309', dot: '#b45309' },
  ERROR: { bg: '#fff1f2', text: '#be123c', dot: '#be123c' },
  DISCONNECTED: { bg: '#f1f5f9', text: '#64748b', dot: '#64748b' },
};

const DARK_TONES: Record<IntegrationStatus, { bg: string; text: string; dot: string }> = {
  CONNECTED: { bg: '#064e3b', text: '#6ee7b7', dot: '#6ee7b7' },
  QR_PENDING: { bg: '#78350f', text: '#fde047', dot: '#fde047' },
  EXPIRED: { bg: '#78350f', text: '#fde047', dot: '#fde047' },
  ERROR: { bg: '#7f1d1d', text: '#fca5a5', dot: '#fca5a5' },
  DISCONNECTED: { bg: '#1e293b', text: '#94a3b8', dot: '#94a3b8' },
};

interface StatusPillProps {
  status: IntegrationStatus;
  style?: any;
}

export function StatusPill({ status, style }: StatusPillProps) {
  const { resolved } = useTheme();
  const isDark = resolved === 'dark';
  const tones = isDark ? DARK_TONES : LIGHT_TONES;
  const tone = tones[status];
  return (
    <View style={[styles.pill, { backgroundColor: tone.bg }, style]}>
      <View style={[styles.dot, { backgroundColor: tone.dot }]} />
      <Text style={[styles.text, { color: tone.text }]}>{LABELS[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  text: { fontSize: 11, fontWeight: '600' },
});