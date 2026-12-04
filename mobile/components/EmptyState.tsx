import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';

export function EmptyState({
  Icon,
  title,
  description,
  action,
}: {
  Icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  const { resolved } = useTheme();
  const isDark = resolved === 'dark';

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#0f172a' : 'transparent' }]}>
      <View style={[styles.iconWrapper, { backgroundColor: isDark ? '#312e81' : '#eef2ff' }]}>
        <Icon size={24} color={isDark ? '#818cf8' : '#4f46e5'} />
      </View>
      <View style={styles.textContainer}>
        <Text style={[styles.title, { color: isDark ? '#f1f5f9' : '#0f172a' }]}>{title}</Text>
        <Text style={[styles.description, { color: isDark ? '#94a3b8' : '#64748b' }]}>{description}</Text>
      </View>
      {action}
    </View>
  );
}

export function Skeleton({ style }: { style?: any }) {
  const { resolved } = useTheme();
  const isDark = resolved === 'dark';
  return <View style={[styles.skeleton, { backgroundColor: isDark ? '#334155' : '#f1f5f9' }, style]} />;
}

export function LoadingOverlay({ visible = true }: { visible?: boolean }) {
  if (!visible) return null;
  return (
    <View style={styles.overlay}>
      <ActivityIndicator size="large" color="#4f46e5" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  iconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: { alignItems: 'center', gap: 4 },
  title: { fontSize: 14, fontWeight: '600' },
  description: { fontSize: 12, lineHeight: 18, textAlign: 'center' },
  skeleton: {
    borderRadius: 8,
  },
  overlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    zIndex: 50,
  },
});