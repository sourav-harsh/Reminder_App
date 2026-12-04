import { View, Text, StyleSheet } from 'react-native';
import { Hash, MessageCircle } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import type { Channel } from '@/types';

const META: Record<Channel, { label: string; Icon: typeof Hash }> = {
  WHATSAPP: { label: 'WhatsApp', Icon: MessageCircle },
  DISCORD: { label: 'Discord', Icon: Hash },
};

interface ChannelChipProps {
  channel: Channel;
  muted?: boolean;
  style?: any;
}

export function ChannelChip({ channel, muted = false, style }: ChannelChipProps) {
  const { resolved } = useTheme();
  const isDark = resolved === 'dark';
  const { label, Icon } = META[channel];
  return (
    <View style={[styles.chip, muted ? styles.chipMuted : styles.chipActive, style]}>
      <Icon size={12} color={muted ? (isDark ? '#94a3b8' : '#64748b') : (isDark ? '#818cf8' : '#4f46e5')} />
      <Text style={[styles.chipText, muted ? styles.chipTextMuted : styles.chipTextActive]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  chipActive: { backgroundColor: '#eef2ff' },
  chipMuted: { backgroundColor: '#f1f5f9' },
  chipText: { fontSize: 10, fontWeight: '600' },
  chipTextActive: { color: '#4f46e5' },
  chipTextMuted: { color: '#64748b' },
});