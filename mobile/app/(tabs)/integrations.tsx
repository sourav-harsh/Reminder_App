import { View, Text, TouchableOpacity, ScrollView, TextInput, StyleSheet, RefreshControl, Alert } from 'react-native';
import React from 'react';
import { Check, Hash, Link2, MessageCircle, RefreshCw, Unlink, AlertTriangle, ExternalLink } from 'lucide-react-native';
import { useIntegrations, useMeta } from '@/hooks/useIntegrations';
import {
  useRefreshWhatsappQr,
  useDisconnectWhatsapp,
  useSaveDiscord,
  useTestDiscord,
  useDisconnectDiscord,
} from '@/hooks/useIntegrations';
import { StatusPill } from '@/components/StatusPill';
import { QrScanner } from '@/components/QrScanner';
import clsx from 'clsx';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  title: { fontSize: 13, fontWeight: '600', color: '#0f172a' },
  subtitle: { fontSize: 11, color: '#64748b', marginTop: 2 },
  section: { marginHorizontal: 16, marginBottom: 20 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  sectionTitle: { fontSize: 12, fontWeight: '600', color: '#0f172a' },
  card: { borderRadius: 16, padding: 16, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e2e8f0' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  linkedInfo: { flex: 1, marginTop: 8 },
  linkedLabel: { fontSize: 11, color: '#64748b' },
  linkedValue: { fontSize: 12, fontWeight: '500', color: '#0f172a' },
  buttonRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  primaryBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: 12, backgroundColor: '#4f46e5' },
  primaryBtnText: { fontSize: 12, fontWeight: '600', color: '#ffffff' },
  ghostBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', backgroundColor: '#ffffff' },
  ghostBtnText: { fontSize: 12, fontWeight: '500', color: '#64748b' },
  input: { width: '100%', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, color: '#0f172a', backgroundColor: '#ffffff' },
  inputLabel: { fontSize: 11, fontWeight: '500', color: '#64748b', marginBottom: 6 },
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 12, borderRadius: 12, marginBottom: 16 },
  noticeSuccess: { backgroundColor: '#ecfdf5' },
  noticeError: { backgroundColor: '#fff1f2' },
  noticeText: { flex: 1, fontSize: 11, lineHeight: 16 },
  footer: { borderTopWidth: 1, borderTopColor: '#e2e8f0', paddingHorizontal: 16, paddingVertical: 12 },
  footerText: { fontSize: 9, color: '#94a3b8', textAlign: 'center' },
  qrContainer: { alignItems: 'center', marginVertical: 16 },
  qrImage: { width: 200, height: 200, borderRadius: 8, backgroundColor: '#f1f5f9' },
  qrText: { marginTop: 8, fontSize: 11, color: '#64748b', textAlign: 'center' },
  linkedAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#e0e7ff', alignItems: 'center', justifyContent: 'center' },
  dangerBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: '#fecaca', backgroundColor: '#fff1f2' },
  dangerBtnText: { fontSize: 12, fontWeight: '500', color: '#ef4444' },
});

const ChannelIcon = ({ name, color }: { name: 'whatsapp' | 'discord'; color: string }) => (
  <View style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
    {name === 'whatsapp' ? <MessageCircle size={18} color="#fff" /> : <Hash size={18} color="#fff" />}
  </View>
);

export default function IntegrationsScreen() {
  const { data, isLoading, isError, refetch } = useIntegrations();
  const { data: meta } = useMeta();

  const refreshQr = useRefreshWhatsappQr();
  const disconnectWhatsapp = useDisconnectWhatsapp();
  const saveDiscord = useSaveDiscord();
  const testDiscord = useTestDiscord();
  const disconnectDiscord = useDisconnectDiscord();

  const [webhook, setWebhook] = React.useState('');
  const [channelLabel, setChannelLabel] = React.useState('');
  const [notice, setNotice] = React.useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  const whatsapp = data?.whatsapp;
  const discord = data?.discord;

  const run = async (action: () => Promise<unknown>, success: string) => {
    setNotice(null);
    try {
      await action();
      setNotice({ tone: 'success', text: success });
    } catch (error: any) {
      setNotice({
        tone: 'error',
        text: error?.message ?? 'Something went wrong. Is the backend running?',
      });
    }
  };

  const handleSaveDiscord = () => {
    if (!webhook.trim()) {
      Alert.alert('Required', 'Please enter a Discord webhook URL');
      return;
    }
    if (!channelLabel.trim()) {
      Alert.alert('Required', 'Please enter a channel label');
      return;
    }
    run(() => saveDiscord.mutateAsync({ webhookUrl: webhook.trim(), channelLabel: channelLabel.trim() }), 'Discord linked successfully');
  };

  const handleTestDiscord = () => {
    run(() => testDiscord.mutateAsync(), 'Test message sent to Discord');
  };

  const handleDisconnect = (label: string, action: () => Promise<unknown>) => {
    Alert.alert('Disconnect', `Are you sure you want to disconnect ${label}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Disconnect', style: 'destructive', onPress: () => run(action, `${label} disconnected`) },
    ]);
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={async () => { await refetch(); }} colors={['#4f46e5']} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>Integrations</Text>
        <Text style={styles.subtitle}>
          Link at least one channel before saving a reminder.
        </Text>
      </View>

      {/* Notice */}
      {notice && (
        <View style={clsx(styles.notice, notice.tone === 'success' ? styles.noticeSuccess : styles.noticeError)}>
          <AlertTriangle size={16} color={notice.tone === 'success' ? '#10b981' : '#ef4444'} />
          <Text style={clsx(styles.noticeText, { color: notice.tone === 'success' ? '#065f46' : '#991b1b' }) }>
            {notice.text}
          </Text>
        </View>
      )}

      {/* WhatsApp Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <ChannelIcon name="whatsapp" color="#25d366" />
          <Text style={styles.sectionTitle}>WhatsApp</Text>
          <StatusPill status={whatsapp?.status ?? 'DISCONNECTED'} />
        </View>

        <View style={styles.card}>
          {whatsapp?.status === 'CONNECTED' ? (
            <>
              <View style={styles.row}>
                <View style={styles.linkedAvatar}>
                  <MessageCircle size={20} color="#4f46e5" />
                </View>
                <View style={styles.linkedInfo}>
                  <Text style={styles.linkedLabel}>Connected</Text>
                  <Text style={styles.linkedValue}>{whatsapp.phone ?? 'Unknown'}</Text>
                </View>
              </View>
              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={styles.ghostBtn}
                  onPress={() => run(() => refreshQr.mutateAsync(), 'QR code refreshed')}
                  disabled={refreshQr.isPending}
                >
                  <RefreshCw size={16} color={refreshQr.isPending ? '#94a3b8' : '#64748b'} />
                  <Text style={clsx(styles.ghostBtnText, { color: refreshQr.isPending ? '#94a3b8' : '#64748b' })}>
                    {refreshQr.isPending ? 'Refreshing...' : 'Refresh QR'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.dangerBtn}
                  onPress={() => handleDisconnect('WhatsApp', () => disconnectWhatsapp.mutateAsync())}
                  disabled={disconnectWhatsapp.isPending}
                >
                  <Unlink size={16} color={disconnectWhatsapp.isPending ? '#fca5a5' : '#ef4444'} />
                  <Text style={clsx(styles.dangerBtnText, { color: disconnectWhatsapp.isPending ? '#fca5a5' : '#ef4444' })}>
                    Disconnect
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              {whatsapp?.qr_code && (
                <View style={styles.qrContainer}>
                  <QrScanner qrData={whatsapp.qr_code} size={200} />
                  <Text style={styles.qrText}>
                    Open WhatsApp → Settings → Linked Devices → Link a Device
                  </Text>
                </View>
              )}
              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={styles.primaryBtn}
                  onPress={() => run(() => refreshQr.mutateAsync(), 'QR code generated')}
                  disabled={refreshQr.isPending}
                >
                  <RefreshCw size={16} color={refreshQr.isPending ? '#a5b4fc' : '#fff'} />
                  <Text style={clsx(styles.primaryBtnText, { color: refreshQr.isPending ? '#a5b4fc' : '#fff' })}>
                    {refreshQr.isPending ? 'Generating...' : 'Generate QR Code'}
                  </Text>
                </TouchableOpacity>
              </View>
              {whatsapp?.qr_expires_at && (
                <Text style={{ ...styles.qrText, marginTop: 4, color: '#94a3b8' }}>
                  QR expires: {new Date(whatsapp.qr_expires_at).toLocaleTimeString()}
                </Text>
              )}
            </>
          )}
        </View>
      </View>

      {/* Discord Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <ChannelIcon name="discord" color="#5865f2" />
          <Text style={styles.sectionTitle}>Discord</Text>
          <StatusPill status={discord?.status ?? 'DISCONNECTED'} />
        </View>

        <View style={styles.card}>
          {discord?.status === 'CONNECTED' ? (
            <>
              <View style={styles.row}>
                <View style={styles.linkedAvatar}>
                  <Hash size={20} color="#5865f2" />
                </View>
                <View style={styles.linkedInfo}>
                  <Text style={styles.linkedLabel}>Connected</Text>
                  <Text style={styles.linkedValue}>{discord.channel_label ?? 'Discord Channel'}</Text>
                </View>
              </View>
              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={styles.ghostBtn}
                  onPress={handleTestDiscord}
                  disabled={testDiscord.isPending}
                >
                  <ExternalLink size={16} color={testDiscord.isPending ? '#94a3b8' : '#64748b'} />
                  <Text style={clsx(styles.ghostBtnText, { color: testDiscord.isPending ? '#94a3b8' : '#64748b' })}>
                    {testDiscord.isPending ? 'Testing...' : 'Test Message'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.dangerBtn}
                  onPress={() => handleDisconnect('Discord', () => disconnectDiscord.mutateAsync())}
                  disabled={disconnectDiscord.isPending}
                >
                  <Unlink size={16} color={disconnectDiscord.isPending ? '#fca5a5' : '#ef4444'} />
                  <Text style={clsx(styles.dangerBtnText, { color: disconnectDiscord.isPending ? '#fca5a5' : '#ef4444' })}>
                    Disconnect
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <Text style={styles.inputLabel}>Webhook URL</Text>
              <TextInput
                style={styles.input}
                value={webhook}
                onChangeText={setWebhook}
                placeholder="https://discord.com/api/webhooks/..."
                autoCapitalize="none"
                autoCorrect={false}
              />
              <Text style={[styles.inputLabel, { marginTop: 12 }]}>Channel Label</Text>
              <TextInput
                style={styles.input}
                value={channelLabel}
                onChangeText={setChannelLabel}
                placeholder="e.g., #general, #alerts, #reminders"
                autoCapitalize="words"
                autoCorrect={false}
              />
              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={styles.primaryBtn}
                  onPress={handleSaveDiscord}
                  disabled={saveDiscord.isPending}
                >
                  <Link2 size={16} color={saveDiscord.isPending ? '#a5b4fc' : '#fff'} />
                  <Text style={clsx(styles.primaryBtnText, { color: saveDiscord.isPending ? '#a5b4fc' : '#fff' })}>
                    {saveDiscord.isPending ? 'Linking...' : 'Link Discord'}
                  </Text>
                </TouchableOpacity>
              </View>
              <Text style={{ ...styles.qrText, marginTop: 8, color: '#94a3b8' }}>
                Get webhook: Server Settings → Integrations → Webhooks → New Webhook
              </Text>
            </>
          )}
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Server: {meta?.server_zone ?? '—'} • Reminders in: {meta?.business_zone ?? '—'}
        </Text>
      </View>
    </ScrollView>
  );
}
