import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ErrorBanner } from '@/components/ui/error-banner';
import { Icon } from '@/components/ui/icon';
import { TextField } from '@/components/ui/text-field';
import { ThemedText } from '@/components/ui/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { CATEGORY_COLOR_NAMES, CATEGORY_COLORS, CATEGORY_ICONS, type CategoryColor, type CategoryIcon } from '@/constants/taxonomy';
import { useTheme } from '@/hooks/use-theme';
import { ApiError } from '@/api/client';

export interface CategoryFormValues {
  name: string;
  icon: CategoryIcon;
  color: CategoryColor;
}

export interface CategoryFormProps {
  initialValues?: CategoryFormValues;
  submitting: boolean;
  submitError: unknown;
  onSubmit: (values: CategoryFormValues) => void;
}

const DEFAULT_ICON: CategoryIcon = 'work';
const DEFAULT_COLOR: CategoryColor = '#0058bd';

export function CategoryForm({ initialValues, submitting, submitError, onSubmit }: CategoryFormProps) {
  const theme = useTheme();
  const [name, setName] = useState(initialValues?.name ?? '');
  const [icon, setIcon] = useState<CategoryIcon>(initialValues?.icon ?? DEFAULT_ICON);
  const [color, setColor] = useState<CategoryColor>(initialValues?.color ?? DEFAULT_COLOR);

  const nameError =
    submitError instanceof ApiError && submitError.status === 409
      ? 'You already have a category with that name.'
      : undefined;
  const otherError =
    submitError instanceof ApiError && submitError.status !== 409 ? submitError.message : undefined;

  const canSubmit = name.trim().length > 0 && !submitting;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {otherError && <ErrorBanner message={otherError} />}

        <View style={styles.section}>
          <ThemedText type="labelMd" themeColor="onSurfaceVariant">
            Category Name
          </ThemedText>
          <TextField
            placeholder="e.g., Work, Shopping"
            value={name}
            onChangeText={setName}
            maxLength={40}
            error={nameError}
          />
        </View>

        <View style={styles.section}>
          <ThemedText type="labelMd" themeColor="onSurfaceVariant">
            Icon
          </ThemedText>
          <View style={styles.iconGrid}>
            {CATEGORY_ICONS.map((iconName) => {
              const selected = iconName === icon;
              return (
                <Pressable
                  key={iconName}
                  onPress={() => setIcon(iconName)}
                  style={[
                    styles.iconCell,
                    {
                      backgroundColor: selected ? theme.primaryContainer : theme.surfaceContainerLowest,
                      borderWidth: selected ? 0 : 1,
                      borderColor: theme.outlineVariant,
                    },
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={iconName.replace('_', ' ')}
                >
                  <Icon
                    name={iconName}
                    size={24}
                    color={selected ? theme.onPrimaryContainer : theme.onSurfaceVariant}
                  />
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText type="labelMd" themeColor="onSurfaceVariant">
            Theme Color
          </ThemedText>
          <View style={styles.swatchRow}>
            {CATEGORY_COLORS.map((swatch) => {
              const selected = swatch === color;
              return (
                <Pressable
                  key={swatch}
                  onPress={() => setColor(swatch)}
                  style={[styles.swatch, { backgroundColor: swatch }, selected && styles.swatchSelected]}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={CATEGORY_COLOR_NAMES[swatch]}
                >
                  {selected && <Icon name="check" size={20} color="#ffffff" />}
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          { backgroundColor: theme.surfaceContainer, borderTopColor: theme.outlineVariant },
        ]}
      >
        {/* Not a pill — DESIGN_SYSTEM.md §4 calls this out as the one primary button with
            radius 12 instead of full, so it doesn't use the shared <Button>. */}
        <Pressable
          onPress={() => onSubmit({ name: name.trim(), icon, color })}
          disabled={!canSubmit}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canSubmit, busy: submitting }}
        >
          <View
            style={[
              styles.saveButton,
              { backgroundColor: theme.primary, opacity: canSubmit ? 1 : 0.5 },
            ]}
          >
            {submitting ? (
              <ActivityIndicator color={theme.onPrimary} />
            ) : (
              <>
                <Icon name="save" size={18} color={theme.onPrimary} />
                <ThemedText type="labelMd" style={{ color: theme.onPrimary }}>
                  Save Category
                </ThemedText>
              </>
            )}
          </View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    padding: Spacing.marginMobile,
    gap: Spacing.xl,
  },
  section: {
    gap: Spacing.sm,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  iconCell: {
    width: '18%',
    aspectRatio: 1,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  swatch: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchSelected: {
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  bottomBar: {
    padding: Spacing.marginMobile,
    borderTopWidth: 1,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    height: 48,
    borderRadius: Radius.md,
  },
});
