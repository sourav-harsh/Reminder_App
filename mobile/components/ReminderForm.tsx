import { View, Text, TouchableOpacity, ScrollView, TextInput, StyleSheet, Platform, Modal } from 'react-native';
import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Check, Hash, MessageCircle, AlertTriangle, Calendar, Clock } from 'lucide-react-native';
import RNDateTimePicker from '@react-native-community/datetimepicker';
import { useCreateReminder, useUpdateReminder } from '@/hooks/useReminders';
import { useIntegrations } from '@/hooks/useIntegrations';
import { todayInputValue } from '@/lib/date';
import { ApiClientError } from '@/lib/apiClient';
import type { Channel, Integrations, Reminder } from '@/types';
import clsx from 'clsx';
import { useTheme } from '@/hooks/useTheme';

const DateTimePicker = RNDateTimePicker;

const schema = z.object({
  title: z.string().trim().min(1, 'Title is required.').max(160, 'Keep the title under 160 characters.'),
  url: z.string().trim().refine((value) => value === '' || /^https?:\/\/\S+$/i.test(value), {
    message: 'Enter a full URL, e.g. https://example.com',
  }),
  note: z.string().trim().max(500, 'Keep the note under 500 characters.'),
  reminderDate: z.string().min(1, 'Pick a date.'),
  reminderTime: z.string().min(1, 'Pick a time.'),
  channels: z.array(z.enum(['WHATSAPP', 'DISCORD'])).min(1, 'Pick at least one channel.'),
});

type FormValues = z.infer<typeof schema>;

const CHANNELS: { id: Channel; label: string; Icon: typeof Hash }[] = [
  { id: 'WHATSAPP', label: 'WhatsApp', Icon: MessageCircle },
  { id: 'DISCORD', label: 'Discord', Icon: Hash },
];

interface ReminderFormProps {
  reminder?: Reminder;
  integrations: Integrations | null;
  onClose: () => void;
  onSaved: () => void;
  onGoToIntegrations: () => void;
}

export function ReminderForm({ reminder, integrations, onClose, onSaved, onGoToIntegrations }: ReminderFormProps) {
  const isEdit = Boolean(reminder);
  const anyLinked = integrations?.anyLinked ?? false;
  const createReminder = useCreateReminder();
  const updateReminder = useUpdateReminder();
  const { resolved } = useTheme();
  const isDark = resolved === 'dark';
  const [topError, setTopError] = React.useState<string | null>(null);
  const [showDatePicker, setShowDatePicker] = React.useState(false);
  const [showTimePicker, setShowTimePicker] = React.useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: reminder?.title ?? '',
      url: typeof reminder?.metadata?.url === 'string' ? reminder.metadata.url : '',
      note: typeof reminder?.metadata?.note === 'string' ? reminder.metadata.note : '',
      reminderDate: reminder?.reminderDate ?? todayInputValue(),
      reminderTime: reminder?.reminderTime ?? '09:00',
      channels: reminder?.channels ?? [],
    },
  });

  const pending = createReminder.isPending || updateReminder.isPending;

  const onSubmit = form.handleSubmit(async (values) => {
    setTopError(null);
    const metadata: Record<string, unknown> = {};
    const url = values.url.trim();
    const note = values.note.trim();
    if (url) metadata.url = url;
    if (note) metadata.note = note;

    try {
      if (reminder) {
        await updateReminder.mutateAsync({
          id: reminder.id,
          input: { title: values.title.trim(), metadata, reminderDate: values.reminderDate, reminderTime: values.reminderTime, channels: values.channels, version: reminder.version },
        });
      } else {
        await createReminder.mutateAsync({
          title: values.title.trim(), metadata, reminderDate: values.reminderDate, reminderTime: values.reminderTime, channels: values.channels,
        });
      }
      onSaved();
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.isNoLinkedChannel) {
          setTopError('Link WhatsApp or Discord first, then you can save this reminder.');
        } else {
          setTopError(error.message);
        }
        Object.entries(error.fieldErrors).forEach(([field, message]) => {
          form.setError(field as keyof FormValues, { message });
        });
      } else {
        setTopError('Could not reach the server. Is the backend running?');
      }
    }
  });

  const toggleChannel = (channel: Channel) => {
    const current = form.getValues('channels');
    const next = current.includes(channel) ? current.filter((item) => item !== channel) : [...current, channel];
    form.setValue('channels', next, { shouldValidate: true });
  };

  const channelError = form.formState.errors.channels?.message;

  const handleDateChange = (event: any, type: 'date' | 'time') => {
    // Handle both old (v8) and new (v9+) event formats
    // v9+: { type: 'set' | 'dismissed', newDate: Date }
    // v8: { nativeEvent: { newDate: Date }, type: 'set' | 'dismissed' }
    const eventType = event.type;
    const newDate = event.newDate ?? new Date(event.nativeEvent?.timestamp);
    
    console.log("Event", event, type);
    console.log("New Date", newDate);
    
    
    if (eventType === 'dismissed') {
      if (type === 'date') setShowDatePicker(false);
      else setShowTimePicker(false);
      return;
    }
    if (newDate) {
      if (type === 'date') {
        const year = newDate.getFullYear();
        const month = String(newDate.getMonth() + 1).padStart(2, '0');
        const day = String(newDate.getDate()).padStart(2, '0');
        form.setValue('reminderDate', `${year}-${month}-${day}`);
        setShowDatePicker(false);
      } else {
        const hours = String(newDate.getHours()).padStart(2, '0');
        const minutes = String(newDate.getMinutes()).padStart(2, '0');
        form.setValue('reminderTime', `${hours}:${minutes}`);
        setShowTimePicker(false);
      }
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#0f172a' : '#f8fafc' }]}>
      <View style={[styles.header, { borderBottomColor: isDark ? '#334155' : '#e2e8f0' }]}>
        <TouchableOpacity onPress={onClose} style={styles.backBtn} activeOpacity={0.8}>
          <ArrowLeft size={20} color={isDark ? '#94a3b8' : '#64748b'} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: isDark ? '#f1f5f9' : '#0f172a' }]}>{isEdit ? 'Edit reminder' : 'New reminder'}</Text>
      </View>

      <ScrollView style={styles.form} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {(topError || !anyLinked) && (
          <View style={[styles.notice, { backgroundColor: isDark ? '#78350f' : '#fffbeb' }]}>
            <AlertTriangle size={16} color={isDark ? '#fde047' : '#b45309'} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.noticeText, { color: isDark ? '#fde047' : '#b45309' }]}>{topError ?? 'Link WhatsApp or Discord first to save a reminder.'}</Text>
              {!anyLinked && (
                <TouchableOpacity onPress={onGoToIntegrations}>
                  <Text style={[styles.noticeLink, { color: isDark ? '#fde047' : '#b45309' }]}>Go to Integrations →</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        {/* Title */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: isDark ? '#94a3b8' : '#64748b' }]}>Title <Text style={styles.labelOptional}>*</Text></Text>
          <Controller
            control={form.control}
            name="title"
            render={({ field }) => (
              <TextInput
                style={[styles.input, form.formState.errors.title && styles.inputError, { backgroundColor: isDark ? '#1e293b' : '#ffffff', color: isDark ? '#f1f5f9' : '#0f172a', borderColor: isDark ? '#334155' : '#e2e8f0' }]}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                placeholder="e.g., Team meeting, Doctor appointment"
                autoCapitalize="sentences"
                placeholderTextColor={isDark ? '#64748b' : '#94a3b8'}
              />
            )}
          />
          {form.formState.errors.title && <Text style={styles.errorText}>{form.formState.errors.title.message}</Text>}
        </View>

        {/* URL (optional) */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: isDark ? '#94a3b8' : '#64748b' }]}>URL <Text style={styles.labelOptional}> (optional)</Text></Text>
          <Controller
            control={form.control}
            name="url"
            render={({ field }) => (
              <TextInput
                style={[styles.input, form.formState.errors.url && styles.inputError, { backgroundColor: isDark ? '#1e293b' : '#ffffff', color: isDark ? '#f1f5f9' : '#0f172a', borderColor: isDark ? '#334155' : '#e2e8f0' }]}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                placeholder="https://example.com"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                placeholderTextColor={isDark ? '#64748b' : '#94a3b8'}
              />
            )}
          />
          {form.formState.errors.url && <Text style={styles.errorText}>{form.formState.errors.url.message}</Text>}
        </View>

        {/* Note (optional) */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: isDark ? '#94a3b8' : '#64748b' }]}>Note <Text style={styles.labelOptional}> (optional)</Text></Text>
          <Controller
            control={form.control}
            name="note"
            render={({ field }) => (
              <TextInput
                style={[styles.input, styles.textarea, form.formState.errors.note && styles.inputError, { backgroundColor: isDark ? '#1e293b' : '#ffffff', color: isDark ? '#f1f5f9' : '#0f172a', borderColor: isDark ? '#334155' : '#e2e8f0' }]}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                placeholder="Add a note..."
                autoCapitalize="sentences"
                multiline
                placeholderTextColor={isDark ? '#64748b' : '#94a3b8'}
              />
            )}
          />
          {form.formState.errors.note && <Text style={styles.errorText}>{form.formState.errors.note.message}</Text>}
        </View>

        {/* Date & Time */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: isDark ? '#94a3b8' : '#64748b' }]}>When <Text style={styles.labelOptional}>*</Text></Text>
          <View style={styles.dateTimeRow}>
            <TouchableOpacity
              style={[styles.dateTimeField, styles.input, form.formState.errors.reminderDate && styles.inputError, { backgroundColor: isDark ? '#1e293b' : '#ffffff', borderColor: isDark ? '#334155' : '#e2e8f0' }]}
              onPress={() => setShowDatePicker(true)}
            >
              <View style={styles.dateTimeInput}>
                <Calendar size={18} color={isDark ? '#64748b' : '#94a3b8'} />
                <Text style={[styles.dateTimeText, { color: isDark ? '#f1f5f9' : '#0f172a' }]}>{form.watch('reminderDate')}</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.dateTimeField, styles.input, form.formState.errors.reminderTime && styles.inputError, { backgroundColor: isDark ? '#1e293b' : '#ffffff', borderColor: isDark ? '#334155' : '#e2e8f0' }]}
              onPress={() => setShowTimePicker(true)}
            >
              <View style={styles.dateTimeInput}>
                <Clock size={18} color={isDark ? '#64748b' : '#94a3b8'} />
                <Text style={[styles.dateTimeText, { color: isDark ? '#f1f5f9' : '#0f172a' }]}>{form.watch('reminderTime')}</Text>
              </View>
            </TouchableOpacity>
          </View>
          {form.formState.errors.reminderDate && <Text style={styles.errorText}>{form.formState.errors.reminderDate.message}</Text>}
          {form.formState.errors.reminderTime && <Text style={styles.errorText}>{form.formState.errors.reminderTime.message}</Text>}
        </View>

        {/* Channels */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: isDark ? '#94a3b8' : '#64748b' }]}>Send via <Text style={styles.labelOptional}>*</Text></Text>
          <View style={styles.channelSection}>
            <View style={styles.channelRow}>
              {CHANNELS.map(({ id, label, Icon }) => {
                const linked = integrations?.[id.toLowerCase() as keyof typeof integrations]?.status === 'CONNECTED';
                const selected = form.watch('channels').includes(id);
                return (
                  <TouchableOpacity
                    key={id}
                    style={[
                      styles.channelBtn,
                      selected ? styles.channelBtnSelected : styles.channelBtnUnselected,
                      !linked && styles.channelBtnDisabled,
                    ]}
                    onPress={() => linked && toggleChannel(id)}
                    disabled={!linked}
                    activeOpacity={linked ? 0.8 : 1}
                  >
                    <Icon size={18} color={selected ? (isDark ? '#818cf8' : '#4f46e5') : linked ? (isDark ? '#64748b' : '#64748b') : (isDark ? '#475569' : '#cbd5e1')} />
                    <Text
                      style={[
                        styles.channelBtnText,
                        selected ? styles.channelBtnTextSelected : styles.channelBtnTextUnselected,
                        !linked && styles.channelBtnTextDisabled,
                      ]}
                    >
                      {label}
                    </Text>
                    {!linked && <View style={styles.channelBadge} />}
                  </TouchableOpacity>
                );
              })}
            </View>
            {channelError && <Text style={styles.errorText}>{channelError}</Text>}
          </View>
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={[styles.footer, { backgroundColor: isDark ? '#0f172a' : '#f8fafc', borderTopColor: isDark ? '#334155' : '#e2e8f0' }]}>
        <TouchableOpacity
          style={[styles.cancelBtn, { backgroundColor: isDark ? '#1e293b' : '#ffffff', borderColor: isDark ? '#334155' : '#e2e8f0' }]}
          onPress={onClose}
          disabled={pending}
          activeOpacity={0.8}
        >
          <Text style={clsx(styles.cancelBtnText, { color: isDark ? '#94a3b8' : '#64748b' })}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.saveBtn}
          onPress={() => form.handleSubmit(onSubmit)()}
          disabled={pending}
          activeOpacity={0.8}
        >
          <Text style={styles.saveBtnText}>{pending ? 'Saving...' : isEdit ? 'Save changes' : 'Create reminder'}</Text>
        </TouchableOpacity>
      </View>

      {/* Date Picker Modal */}
      {showDatePicker && (
        <Modal transparent visible={true} onRequestClose={() => setShowDatePicker(false)}>
          <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.5)' }]} onTouchStart={() => setShowDatePicker(false)}>
            <View style={[styles.modalContent, { backgroundColor: isDark ? '#1e293b' : '#fff' }]}>
              <View style={[styles.modalHeader, { borderBottomColor: isDark ? '#334155' : '#e2e8f0' }]}>
                <Text style={[styles.modalTitle, { color: isDark ? '#f1f5f9' : '#0f172a' }]}>Pick a date</Text>
                <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                  <Text style={styles.modalClose}>Done</Text>
                </TouchableOpacity>
              </View>
              <DateTimePicker
                testID="datePicker"
                value={new Date(form.watch('reminderDate'))}
                mode="date"
                minimumDate={new Date()}
                is24Hour={true}
                onValueChange={(event) => handleDateChange(event, 'date')}
                display="default"
              />
            </View>
          </View>
        </Modal>
      )}

      {/* Time Picker Modal */}
      {showTimePicker && (
        <Modal transparent visible={true} onRequestClose={() => setShowTimePicker(false)}>
          <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.5)' }]} onTouchStart={() => setShowTimePicker(false)}>
            <View style={[styles.modalContent, { backgroundColor: isDark ? '#1e293b' : '#fff' }]}>
              <View style={[styles.modalHeader, { borderBottomColor: isDark ? '#334155' : '#e2e8f0' }]}>
                <Text style={[styles.modalTitle, { color: isDark ? '#f1f5f9' : '#0f172a' }]}>Pick a time</Text>
                <TouchableOpacity onPress={() => setShowTimePicker(false)}>
                  <Text style={styles.modalClose}>Done</Text>
                </TouchableOpacity>
              </View>
              <DateTimePicker
                testID="timePicker"
                value={new Date(`1970-01-01T${form.watch('reminderTime')}:00`)}
                mode="time"
                is24Hour={true}
                onChange={(event) => handleDateChange(event, 'time')}
                display="default"
              />
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: 1, paddingHorizontal: 12, paddingVertical: 10 },
  backBtn: { padding: 8 },
  headerTitle: { flex: 1, fontSize: 13, fontWeight: '600' },
  form: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 100 },
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 12, borderRadius: 12, marginBottom: 16 },
  noticeText: { flex: 1, fontSize: 11, lineHeight: 16 },
  noticeLink: { fontWeight: '600', textDecorationLine: 'underline' },
  field: { marginBottom: 16 },
  label: { fontSize: 11, fontWeight: '500', marginBottom: 6 },
  labelOptional: { fontWeight: '400', color: '#94a3b8' },
  input: { width: '100%', borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13 },
  inputError: { borderColor: '#fecaca' },
  textarea: { minHeight: 80, textAlignVertical: 'top' },
  errorText: { fontSize: 10, color: '#be123c', marginTop: 4 },
  dateTimeRow: { flexDirection: 'row', gap: 12 },
  dateTimeField: { flex: 1 },
  dateTimeInput: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dateTimeText: { fontSize: 13 },
  channelSection: { marginTop: 8 },
  channelRow: { flexDirection: 'row', gap: 8 },
  channelBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 8 },
  channelBtnSelected: { borderColor: '#4f46e5', backgroundColor: '#eef2ff' },
  channelBtnUnselected: { borderColor: '#e2e8f0', backgroundColor: '#ffffff' },
  channelBtnDisabled: { opacity: 0.5 },
  channelBtnTextSelected: { color: '#4f46e5', fontWeight: '600' },
  channelBtnTextUnselected: { color: '#64748b' },
  channelBtnTextDisabled: { color: '#cbd5e1' },
  channelBadge: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#b45309' },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderTopWidth: 1 },
  cancelBtn: { flex: 1, borderWidth: 1, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  cancelBtnText: { fontSize: 12, fontWeight: '500' },
  saveBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 12, backgroundColor: '#4f46e5', paddingVertical: 12 },
  saveBtnText: { fontSize: 12, fontWeight: '600', color: '#ffffff' },
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalContent: { borderTopLeftRadius: 16, borderTopRightRadius: 16, paddingBottom: 16 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1 },
  modalTitle: { fontSize: 16, fontWeight: '600' },
  modalClose: { fontSize: 16, fontWeight: '600', color: '#4f46e5' },
});
