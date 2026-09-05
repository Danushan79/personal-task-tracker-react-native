import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { ApiError } from '@/api/client';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { ErrorBanner } from '@/components/ui/error-banner';
import { Fab } from '@/components/ui/fab';
import { Icon } from '@/components/ui/icon';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { ThemedText } from '@/components/ui/themed-text';
import { VoiceSection } from '@/components/task/voice-section';
import { Radius, Spacing } from '@/constants/theme';
import { useCategories } from '@/hooks/use-categories';
import { useTheme } from '@/hooks/use-theme';
import type {
  CreateTaskRequest,
  ParsedTaskDraft,
  TaskDetail,
  TaskPriority,
  TaskRecurrence,
  UpdateTaskRequest,
} from '@/types/api';
import { fromApiDateString, fromApiTimeString, toApiDateString, toApiTimeString } from '@/utils/date';
import { consumePendingCategorySelection } from '@/utils/pending-selection';

export interface TaskFormValues {
  title: string;
  description: string;
  categoryId: string | null;
  dueDate: Date | null;
  dueTime: Date | null;
  priority: TaskPriority;
  recurrence: TaskRecurrence;
}

function fromInitialTask(task?: TaskDetail): TaskFormValues {
  if (!task) {
    return { title: '', description: '', categoryId: null, dueDate: null, dueTime: null, priority: 'medium', recurrence: 'none' };
  }

  const due = task.dueAt ? new Date(task.dueAt) : null;

  return {
    title: task.title,
    description: task.description ?? '',
    categoryId: task.category?.id ?? null,
    dueDate: due,
    dueTime: task.hasTime ? due : null,
    priority: task.priority,
    recurrence: task.recurrence,
  };
}

function valuesEqual(a: TaskFormValues, b: TaskFormValues): boolean {
  return (
    a.title === b.title &&
    a.description === b.description &&
    a.categoryId === b.categoryId &&
    a.dueDate?.getTime() === b.dueDate?.getTime() &&
    a.dueTime?.getTime() === b.dueTime?.getTime() &&
    a.priority === b.priority &&
    a.recurrence === b.recurrence
  );
}

function toRequestBody(values: TaskFormValues): CreateTaskRequest {
  return {
    title: values.title.trim(),
    description: values.description.trim() || null,
    categoryId: values.categoryId,
    dueDate: values.dueDate ? toApiDateString(values.dueDate) : undefined,
    dueTime: values.dueDate && values.dueTime ? toApiTimeString(values.dueTime) : undefined,
    priority: values.priority,
    recurrence: values.recurrence,
  };
}

/** Edit mode PATCHes only what actually changed (M6.5) — editing just the title must leave `dueAt` untouched. */
function toPartialRequestBody(values: TaskFormValues, initial: TaskFormValues): UpdateTaskRequest {
  const body: UpdateTaskRequest = {};

  if (values.title.trim() !== initial.title) body.title = values.title.trim();
  if (values.description.trim() !== initial.description) body.description = values.description.trim() || null;
  if (values.categoryId !== initial.categoryId) body.categoryId = values.categoryId;
  if (values.priority !== initial.priority) body.priority = values.priority;

  const dueChanged =
    values.dueDate?.getTime() !== initial.dueDate?.getTime() ||
    values.dueTime?.getTime() !== initial.dueTime?.getTime();
  if (dueChanged) {
    body.dueDate = values.dueDate ? toApiDateString(values.dueDate) : null;
    body.dueTime = values.dueDate && values.dueTime ? toApiTimeString(values.dueTime) : undefined;
  }
  // recurrence must accompany a due-date change (API_CONTRACT.md — 422 with no dueDate);
  // otherwise only send it if it changed on its own.
  if (dueChanged || values.recurrence !== initial.recurrence) body.recurrence = values.recurrence;

  return body;
}

const RECURRENCE_OPTIONS: { value: TaskRecurrence; label: string }[] = [
  { value: 'none', label: 'Does not repeat' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

export interface TaskFormProps {
  mode: 'create' | 'edit';
  initialTask?: TaskDetail;
  submitting: boolean;
  submitError: unknown;
  onSubmit: (body: CreateTaskRequest | UpdateTaskRequest) => void;
}

/** Shared by `/task/new` and `/task/[id]/edit` (M6). The voice section is static-only here — M9 wires it up. */
export function TaskForm({ mode, initialTask, submitting, submitError, onSubmit }: TaskFormProps) {
  const theme = useTheme();
  const categoriesQuery = useCategories();

  const initialValues = fromInitialTask(initialTask);
  const [values, setValues] = useState<TaskFormValues>(initialValues);
  const [showDiscardSheet, setShowDiscardSheet] = useState(false);
  const [showRepeatSheet, setShowRepeatSheet] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [pendingRecurrence, setPendingRecurrence] = useState<TaskRecurrence | null>(null);

  // A category created via "+ New" comes back auto-selected (FR-3.4) — checked once on mount,
  // which is when this screen (a fresh route push) regains focus after /category/new pops.
  useEffect(() => {
    const pendingId = consumePendingCategorySelection();
    if (pendingId) {
      // Deliberate: syncing a one-shot external handoff (see pending-selection.ts) into
      // form state on mount — not representable as a pure render-time derivation, since
      // the module-level value must also be cleared exactly once (see D-M15).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setValues((prev) => ({ ...prev, categoryId: pendingId }));
    }
  }, []);

  const isDirty = !valuesEqual(values, initialValues);
  const canSubmit = values.title.trim().length > 0 && !submitting;

  const titleError =
    submitError instanceof ApiError && submitError.status === 400
      ? (submitError.details as { path?: string[]; message?: string }[] | undefined)?.find((d) =>
          d.path?.includes('title'),
        )?.message
      : undefined;
  const bannerError = submitError instanceof ApiError && !titleError ? submitError.message : undefined;

  function handleClose() {
    if (isDirty) {
      setShowDiscardSheet(true);
    } else {
      router.back();
    }
  }

  function handleSubmit() {
    if (!canSubmit) return;
    onSubmit(mode === 'edit' ? toPartialRequestBody(values, initialValues) : toRequestBody(values));
  }

  /** Voice only ever populates `values` — the user still reviews and taps Save, same as typing. */
  function handleVoiceDraft(draft: ParsedTaskDraft) {
    setValues((prev) => ({
      ...prev,
      title: draft.title || prev.title,
      description: draft.description ?? prev.description,
      categoryId: draft.categoryId ?? prev.categoryId,
      dueDate: draft.dueDate ? fromApiDateString(draft.dueDate) : prev.dueDate,
      dueTime: draft.dueDate && draft.dueTime ? fromApiTimeString(draft.dueTime) : prev.dueTime,
      recurrence: draft.recurrence,
      priority: draft.priority,
    }));
  }

  function handleSelectRecurrence(option: TaskRecurrence) {
    setShowRepeatSheet(false);
    if (option !== 'none' && !values.dueDate) {
      setPendingRecurrence(option);
      setShowDatePicker(true);
    } else {
      setValues((prev) => ({ ...prev, recurrence: option }));
    }
  }

  function handleDateChange(event: DateTimePickerEvent, selected?: Date) {
    setShowDatePicker(false);
    if (event.type !== 'set' || !selected) {
      setPendingRecurrence(null);
      return;
    }
    setValues((prev) => ({
      ...prev,
      dueDate: selected,
      recurrence: pendingRecurrence ?? prev.recurrence,
    }));
    setPendingRecurrence(null);
  }

  function handleTimeChange(event: DateTimePickerEvent, selected?: Date) {
    setShowTimePicker(false);
    if (event.type !== 'set' || !selected) return;
    setValues((prev) => ({ ...prev, dueTime: selected }));
  }

  const recurrenceLabel = RECURRENCE_OPTIONS.find((o) => o.value === values.recurrence)?.label ?? 'Does not repeat';

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { borderBottomColor: theme.outlineVariant }]}>
        <Pressable onPress={handleClose} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close">
          <Icon name="close" size={24} color={theme.onSurface} />
        </Pressable>
        <ThemedText type="headlineMd" themeColor="primary">
          {mode === 'create' ? 'New Task' : 'Edit Task'}
        </ThemedText>
        <Pressable onPress={handleSubmit} disabled={!canSubmit} hitSlop={12} accessibilityRole="button">
          <ThemedText type="bodyLg" themeColor={canSubmit ? 'primary' : 'onSurfaceVariant'} style={styles.bold}>
            Save
          </ThemedText>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {bannerError && <ErrorBanner message={bannerError} />}

        {mode === 'create' && <VoiceSection onDraft={handleVoiceDraft} />}

        <TextInput
          style={[styles.titleInput, { backgroundColor: theme.surface, color: theme.onSurface }]}
          placeholder="What needs to be done?"
          placeholderTextColor={theme.outline}
          value={values.title}
          onChangeText={(title) => setValues((prev) => ({ ...prev, title }))}
        />

        <TextInput
          style={[styles.descriptionInput, { backgroundColor: theme.surface, color: theme.onSurface }]}
          placeholder="Add details..."
          placeholderTextColor={theme.outline}
          value={values.description}
          onChangeText={(description) => setValues((prev) => ({ ...prev, description }))}
          multiline
          numberOfLines={3}
        />

        <View style={styles.fieldGroup}>
          <ThemedText type="labelMd" themeColor="onSurfaceVariant">
            Category
          </ThemedText>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillRow}>
            {categoriesQuery.data?.items.map((category) => {
              const selected = category.id === values.categoryId;
              return (
                <Pressable
                  key={category.id}
                  onPress={() =>
                    setValues((prev) => ({ ...prev, categoryId: selected ? null : category.id }))
                  }
                  style={[
                    styles.categoryPill,
                    {
                      backgroundColor: selected ? theme.primaryContainer : theme.surface,
                      borderWidth: selected ? 0 : 1,
                      borderColor: theme.outlineVariant,
                    },
                  ]}
                >
                  <Icon
                    name={category.icon}
                    size={16}
                    filled={selected}
                    color={selected ? theme.onPrimaryContainer : theme.onSurface}
                  />
                  <ThemedText
                    type="labelMd"
                    style={{ color: selected ? theme.onPrimaryContainer : theme.onSurface }}
                  >
                    {category.name}
                  </ThemedText>
                </Pressable>
              );
            })}
            <Pressable
              onPress={() => router.push('/category/new')}
              style={[styles.categoryPill, { borderWidth: 1, borderColor: theme.outlineVariant }]}
            >
              <Icon name="add" size={16} color={theme.onSurface} />
              <ThemedText type="labelMd">New</ThemedText>
            </Pressable>
          </ScrollView>
        </View>

        <View style={styles.dateTimeRow}>
          <View style={styles.dateTimeField}>
            <ThemedText type="labelMd" themeColor="onSurfaceVariant">
              Due Date
            </ThemedText>
            <Pressable
              onPress={() => setShowDatePicker(true)}
              style={[styles.pressableField, { backgroundColor: theme.surface }]}
            >
              <Icon name="calendar_today" size={18} color={theme.outline} />
              <ThemedText
                type="bodyMd"
                themeColor={values.dueDate ? 'onSurface' : 'outline'}
                style={styles.pressableFieldLabel}
              >
                {values.dueDate ? toApiDateString(values.dueDate) : 'Select date'}
              </ThemedText>
              {values.dueDate && (
                <Pressable
                  onPress={() => setValues((prev) => ({ ...prev, dueDate: null, dueTime: null, recurrence: 'none' }))}
                  hitSlop={8}
                >
                  <Icon name="close" size={16} color={theme.onSurfaceVariant} />
                </Pressable>
              )}
            </Pressable>
          </View>

          <View style={styles.dateTimeField}>
            <ThemedText type="labelMd" themeColor="onSurfaceVariant">
              Due Time
            </ThemedText>
            <Pressable
              onPress={() => values.dueDate && setShowTimePicker(true)}
              disabled={!values.dueDate}
              style={[
                styles.pressableField,
                { backgroundColor: theme.surface, opacity: values.dueDate ? 1 : 0.5 },
              ]}
            >
              <Icon name="schedule" size={18} color={theme.outline} />
              <ThemedText
                type="bodyMd"
                themeColor={values.dueTime ? 'onSurface' : 'outline'}
                style={styles.pressableFieldLabel}
              >
                {values.dueTime ? toApiTimeString(values.dueTime) : 'Select time'}
              </ThemedText>
              {values.dueTime && (
                <Pressable onPress={() => setValues((prev) => ({ ...prev, dueTime: null }))} hitSlop={8}>
                  <Icon name="close" size={16} color={theme.onSurfaceVariant} />
                </Pressable>
              )}
            </Pressable>
          </View>
        </View>

        <Pressable
          onPress={() => setShowRepeatSheet(true)}
          style={[styles.pressableField, styles.repeatField, { backgroundColor: theme.surface }]}
        >
          <Icon name="autorenew" size={18} color={theme.outline} />
          <ThemedText type="bodyMd" style={styles.pressableFieldLabel}>
            {recurrenceLabel}
          </ThemedText>
          <Icon name="arrow_drop_down" size={20} color={theme.outline} />
        </Pressable>

        <View style={styles.fieldGroup}>
          <ThemedText type="labelMd" themeColor="onSurfaceVariant">
            Priority
          </ThemedText>
          <SegmentedControl
            options={[
              { value: 'low', label: 'Low' },
              { value: 'medium', label: 'Medium' },
              { value: 'high', label: 'High' },
            ]}
            value={values.priority}
            onChange={(priority) => setValues((prev) => ({ ...prev, priority }))}
          />
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      <Fab icon="check" onPress={handleSubmit} style={styles.fab} />

      {showDatePicker && (
        <DateTimePicker value={values.dueDate ?? new Date()} mode="date" onChange={handleDateChange} />
      )}
      {showTimePicker && (
        <DateTimePicker value={values.dueTime ?? new Date()} mode="time" onChange={handleTimeChange} />
      )}

      <BottomSheet visible={showRepeatSheet} onClose={() => setShowRepeatSheet(false)}>
        {RECURRENCE_OPTIONS.map((option) => (
          <Pressable key={option.value} onPress={() => handleSelectRecurrence(option.value)} style={styles.sheetRow}>
            <ThemedText type="bodyLg">{option.label}</ThemedText>
          </Pressable>
        ))}
      </BottomSheet>

      <BottomSheet visible={showDiscardSheet} onClose={() => setShowDiscardSheet(false)}>
        <ThemedText type="headlineMd" style={styles.centered}>
          Discard this task?
        </ThemedText>
        <View style={styles.discardActions}>
          <Button label="Discard" variant="primary" onPress={() => router.back()} />
          <Button label="Keep editing" variant="text" onPress={() => setShowDiscardSheet(false)} />
        </View>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 64,
    paddingHorizontal: Spacing.marginMobile,
    borderBottomWidth: 1,
  },
  bold: { fontFamily: 'Inter_700Bold' },
  scrollContent: {
    padding: Spacing.marginMobile,
    gap: Spacing.md,
    paddingBottom: 96,
  },
  titleInput: {
    borderRadius: Radius.lg,
    padding: Spacing.md,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 22,
    lineHeight: 28,
  },
  descriptionInput: {
    borderRadius: Radius.lg,
    padding: Spacing.md,
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 20,
    textAlignVertical: 'top',
    minHeight: 72,
  },
  fieldGroup: { gap: Spacing.sm },
  pillRow: { gap: Spacing.sm },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    borderRadius: 999,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  dateTimeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  dateTimeField: { flex: 1, gap: Spacing.sm },
  pressableField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.base,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minHeight: 48,
  },
  pressableFieldLabel: { flex: 1 },
  repeatField: {},
  bottomSpacer: { height: 32 },
  fab: { bottom: Spacing.md },
  sheetRow: { paddingVertical: Spacing.md },
  centered: { textAlign: 'center' },
  discardActions: { gap: Spacing.sm, marginTop: Spacing.lg },
});
