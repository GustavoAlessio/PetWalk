import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Platform,
  Alert,
  RefreshControl,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useReminders } from '../../hooks/useReminders';
import { Reminder, ReminderType, ReminderFrequency } from '../../types';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';

const FREQUENCY_LABELS: Record<ReminderFrequency, string> = {
  daily: 'Todos os dias',
  weekdays: 'Dias de semana',
  weekends: 'Finais de semana',
  custom: 'Personalizado',
};

const STATUS_CONFIG = {
  pending: { label: 'Agendado', color: Colors.text.secondary, bgColor: Colors.surfaceVariant },
  active: { label: 'Janela aberta', color: Colors.success, bgColor: `${Colors.success}20` },
  completed: { label: 'Concluído ✓', color: Colors.success, bgColor: `${Colors.success}20` },
  missed: { label: 'Prazo encerrado', color: Colors.text.disabled, bgColor: Colors.surfaceVariant },
};

export default function RemindersScreen() {
  const { user, pet } = useSelector((state: RootState) => state.auth);
  const {
    walkReminders,
    feedingReminders,
    completedToday,
    totalActive,
    isLoading,
    loadReminders,
    markAsDone,
    createReminder,
    deleteReminder,
    getStatus,
    canMarkAsDone,
  } = useReminders();

  const [showAddModal, setShowAddModal] = useState(false);
  const [newType, setNewType] = useState<ReminderType>('walk');
  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState(new Date());
  const [newFrequency, setNewFrequency] = useState<ReminderFrequency>('daily');
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadReminders();
    setRefreshing(false);
  };

  const handleMarkDone = async (reminderId: string) => {
    const success = await markAsDone(reminderId);
    if (!success) {
      Alert.alert(
        'Fora do horário',
        'Você só pode marcar como feito dentro de 30 minutos antes ou depois do horário agendado.',
        [{ text: 'Entendi' }]
      );
    }
  };

  const handleAddReminder = async () => {
    const hours = newTime.getHours().toString().padStart(2, '0');
    const minutes = newTime.getMinutes().toString().padStart(2, '0');
    const timeStr = `${hours}:${minutes}`;
    const title = newTitle.trim() || (newType === 'walk' ? 'Passeio' : 'Ração');

    await createReminder({
      type: newType,
      title,
      time: timeStr,
      frequency: newFrequency,
    });

    setShowAddModal(false);
    setNewTitle('');
    setNewTime(new Date());
    setNewFrequency('daily');
  };

  const handleDeleteReminder = (id: string) => {
    Alert.alert('Remover Lembrete', 'Tem certeza que deseja remover este lembrete?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: () => deleteReminder(id),
      },
    ]);
  };

  const renderReminder = (reminder: Reminder) => {
    const status = getStatus(reminder);
    const canDone = canMarkAsDone(reminder);
    const statusConfig = STATUS_CONFIG[status];

    return (
      <View key={reminder.id} style={styles.reminderCard}>
        <View style={styles.reminderLeft}>
          <View style={[styles.reminderIcon, { backgroundColor: reminder.type === 'walk' ? `${Colors.primary}20` : `${Colors.success}20` }]}>
            <Text style={styles.reminderTypeEmoji}>{reminder.type === 'walk' ? '🐾' : '🍽️'}</Text>
          </View>
          <View style={styles.reminderInfo}>
            <Text style={styles.reminderTitle}>{reminder.title}</Text>
            <Text style={styles.reminderTime}>⏰ {reminder.time} • {FREQUENCY_LABELS[reminder.frequency]}</Text>
            <View style={[styles.statusBadge, { backgroundColor: statusConfig.bgColor }]}>
              <Text style={[styles.statusLabel, { color: statusConfig.color }]}>
                {statusConfig.label}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.reminderActions}>
          {!reminder.completedToday && (
            <TouchableOpacity
              style={[
                styles.doneButton,
                canDone && styles.doneButtonActive,
                !canDone && styles.doneButtonDisabled,
              ]}
              onPress={() => handleMarkDone(reminder.id)}
              disabled={!canDone}
            >
              <Ionicons
                name={canDone ? 'checkmark-circle' : 'time-outline'}
                size={16}
                color={canDone ? Colors.white : Colors.text.disabled}
              />
              <Text style={[styles.doneButtonText, !canDone && styles.doneButtonTextDisabled]}>
                {canDone ? 'Feito!' : status === 'missed' ? 'Encerrado' : 'Aguardando'}
              </Text>
            </TouchableOpacity>
          )}

          {reminder.completedToday && (
            <View style={styles.completedBadge}>
              <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
            </View>
          )}

          <TouchableOpacity
            onPress={() => handleDeleteReminder(reminder.id)}
            style={styles.deleteButton}
          >
            <Ionicons name="trash-outline" size={18} color={Colors.error} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={[Colors.primary, Colors.primaryLight]}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Lembretes 🔔</Text>
        <Text style={styles.headerSubtitle}>{pet?.name || 'Pet'}</Text>

        <View style={styles.statsRow}>
          <View style={styles.headerStat}>
            <Text style={styles.headerStatValue}>{completedToday}</Text>
            <Text style={styles.headerStatLabel}>Hoje</Text>
          </View>
          <View style={styles.headerStatDivider} />
          <View style={styles.headerStat}>
            <Text style={styles.headerStatValue}>{totalActive}</Text>
            <Text style={styles.headerStatLabel}>Ativos</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
        }
      >
        {/* Walk Reminders */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🐾 Passeios</Text>
            <Text style={styles.sectionCount}>{walkReminders.length} lembrete(s)</Text>
          </View>
          {walkReminders.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>🐕</Text>
              <Text style={styles.emptyText}>Nenhum lembrete de passeio</Text>
            </View>
          ) : (
            walkReminders.map(renderReminder)
          )}
        </View>

        {/* Feeding Reminders */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🍽️ Ração</Text>
            <Text style={styles.sectionCount}>{feedingReminders.length} lembrete(s)</Text>
          </View>
          {feedingReminders.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>🦴</Text>
              <Text style={styles.emptyText}>Nenhum lembrete de ração</Text>
            </View>
          ) : (
            feedingReminders.map(renderReminder)
          )}
        </View>

        {/* Grace Period Info */}
        <View style={styles.infoCard}>
          <Ionicons name="information-circle" size={20} color={Colors.primary} />
          <Text style={styles.infoText}>
            Você pode marcar como feito 30 minutos antes ou depois do horário agendado.
          </Text>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setShowAddModal(true)}
        activeOpacity={0.85}
      >
        <LinearGradient
          colors={[Colors.primary, Colors.secondary]}
          style={styles.fabGradient}
        >
          <Ionicons name="add" size={28} color={Colors.white} />
        </LinearGradient>
      </TouchableOpacity>

      {/* Add Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Novo Lembrete</Text>

            {/* Type Selector */}
            <View style={styles.typeSelector}>
              <TouchableOpacity
                style={[styles.typeOption, newType === 'walk' && styles.typeOptionActive]}
                onPress={() => setNewType('walk')}
              >
                <Text style={styles.typeOptionEmoji}>🐾</Text>
                <Text style={[styles.typeOptionLabel, newType === 'walk' && styles.typeOptionLabelActive]}>
                  Passeio
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeOption, newType === 'feeding' && styles.typeOptionActive]}
                onPress={() => setNewType('feeding')}
              >
                <Text style={styles.typeOptionEmoji}>🍽️</Text>
                <Text style={[styles.typeOptionLabel, newType === 'feeding' && styles.typeOptionLabelActive]}>
                  Ração
                </Text>
              </TouchableOpacity>
            </View>

            {/* Time Picker */}
            <TouchableOpacity
              style={styles.timePickerButton}
              onPress={() => setShowTimePicker(true)}
            >
              <Ionicons name="time-outline" size={20} color={Colors.primary} />
              <Text style={styles.timePickerText}>
                {newTime.getHours().toString().padStart(2, '0')}:{newTime.getMinutes().toString().padStart(2, '0')}
              </Text>
            </TouchableOpacity>

            {showTimePicker && (
              <DateTimePicker
                value={newTime}
                mode="time"
                is24Hour={true}
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(_, selectedTime) => {
                  setShowTimePicker(Platform.OS === 'ios');
                  if (selectedTime) setNewTime(selectedTime);
                }}
              />
            )}

            {/* Frequency */}
            <View style={styles.frequencyRow}>
              {(['daily', 'weekdays', 'weekends'] as ReminderFrequency[]).map((freq) => (
                <TouchableOpacity
                  key={freq}
                  style={[
                    styles.freqOption,
                    newFrequency === freq && styles.freqOptionActive,
                  ]}
                  onPress={() => setNewFrequency(freq)}
                >
                  <Text style={[styles.freqLabel, newFrequency === freq && styles.freqLabelActive]}>
                    {FREQUENCY_LABELS[freq].split(' ')[0]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowAddModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.addConfirmButton}
                onPress={handleAddReminder}
              >
                <LinearGradient
                  colors={[Colors.primary, Colors.secondary]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.addConfirmGradient}
                >
                  <Text style={styles.addConfirmText}>Adicionar</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingTop: 60,
    paddingBottom: Spacing.xl,
    paddingHorizontal: Spacing.base,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.bold,
    color: Colors.white,
  },
  headerSubtitle: {
    fontSize: Typography.sizes.base,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: Spacing.base,
  },
  statsRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xl },
  headerStat: { alignItems: 'center' },
  headerStatValue: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.bold,
    color: Colors.white,
  },
  headerStatLabel: {
    fontSize: Typography.sizes.sm,
    color: 'rgba(255,255,255,0.8)',
  },
  headerStatDivider: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.3)' },
  scroll: { flex: 1 },
  section: { padding: Spacing.base },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    color: Colors.text.primary,
  },
  sectionCount: {
    fontSize: Typography.sizes.sm,
    color: Colors.text.secondary,
  },
  reminderCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Shadows.sm,
  },
  reminderLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: Spacing.sm },
  reminderIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reminderTypeEmoji: { fontSize: 22 },
  reminderInfo: { flex: 1 },
  reminderTitle: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.semibold,
    color: Colors.text.primary,
  },
  reminderTime: {
    fontSize: Typography.sizes.sm,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    marginTop: 4,
  },
  statusLabel: { fontSize: Typography.sizes.xs, fontWeight: Typography.weights.semibold },
  reminderActions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  doneButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    gap: 4,
    backgroundColor: Colors.surfaceVariant,
  },
  doneButtonActive: { backgroundColor: Colors.success },
  doneButtonDisabled: { backgroundColor: Colors.surfaceVariant },
  doneButtonText: {
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.semibold,
    color: Colors.white,
  },
  doneButtonTextDisabled: { color: Colors.text.disabled },
  completedBadge: { padding: 4 },
  deleteButton: { padding: 4 },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.sm,
    ...Shadows.sm,
  },
  emptyEmoji: { fontSize: 40, marginBottom: Spacing.sm },
  emptyText: { fontSize: Typography.sizes.base, color: Colors.text.secondary },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: `${Colors.primary}10`,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginHorizontal: Spacing.base,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: `${Colors.primary}30`,
  },
  infoText: {
    flex: 1,
    fontSize: Typography.sizes.sm,
    color: Colors.text.secondary,
    lineHeight: 18,
  },
  fab: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 100 : 80,
    right: Spacing.base,
    borderRadius: 28,
    overflow: 'hidden',
    ...Shadows.lg,
  },
  fabGradient: {
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: Spacing.xl,
    paddingBottom: Platform.OS === 'ios' ? 44 : Spacing.xl,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: Spacing.base,
  },
  modalTitle: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
    color: Colors.text.primary,
    textAlign: 'center',
    marginBottom: Spacing.base,
  },
  typeSelector: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.base },
  typeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 2,
    borderColor: Colors.border,
    gap: Spacing.sm,
    backgroundColor: Colors.background,
  },
  typeOptionActive: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}10`,
  },
  typeOptionEmoji: { fontSize: 20 },
  typeOptionLabel: { fontSize: Typography.sizes.base, color: Colors.text.secondary, fontWeight: Typography.weights.semibold },
  typeOptionLabelActive: { color: Colors.primary },
  timePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.base,
    backgroundColor: Colors.surfaceVariant,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.base,
    gap: Spacing.sm,
  },
  timePickerText: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.bold,
    color: Colors.primary,
  },
  frequencyRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.xl },
  freqOption: {
    flex: 1,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xs,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  freqOptionActive: { borderColor: Colors.primary, backgroundColor: `${Colors.primary}10` },
  freqLabel: { fontSize: Typography.sizes.sm, color: Colors.text.secondary, fontWeight: Typography.weights.medium },
  freqLabelActive: { color: Colors.primary, fontWeight: Typography.weights.bold },
  modalButtons: { flexDirection: 'row', gap: Spacing.sm },
  cancelButton: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  cancelButtonText: { color: Colors.text.secondary, fontWeight: Typography.weights.semibold, fontSize: Typography.sizes.base },
  addConfirmButton: { flex: 2, borderRadius: BorderRadius.lg, overflow: 'hidden', ...Shadows.primary },
  addConfirmGradient: { paddingVertical: Spacing.md, alignItems: 'center' },
  addConfirmText: { color: Colors.white, fontWeight: Typography.weights.bold, fontSize: Typography.sizes.base },
});
