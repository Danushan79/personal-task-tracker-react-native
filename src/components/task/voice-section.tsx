import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { recognizer } from '@/features/voice';
import { Icon } from '@/components/ui/icon';
import { ThemedText } from '@/components/ui/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useVoiceTaskFill } from '@/hooks/use-voice-task-fill';
import type { ParsedTaskDraft } from '@/types/api';

export interface VoiceSectionProps {
  onDraft: (draft: ParsedTaskDraft) => void;
}

/**
 * The idle layout was M6.6's static placeholder; this makes it live (M9.4-M9.6), talking
 * only to `useVoiceTaskFill` — never `recognizer` directly (ai/ARCHITECTURE.md "Rules").
 */
export function VoiceSection({ onDraft }: VoiceSectionProps) {
  const theme = useTheme();
  const [available, setAvailable] = useState(false);
  const { status, interimText, error, toggle } = useVoiceTaskFill({ onDraft });

  const pulse = useSharedValue(1);
  const panelProgress = useSharedValue(0);
  const [panelMounted, setPanelMounted] = useState(false);

  const isActive = status === 'listening' || status === 'transcribing' || status === 'filling';

  useEffect(() => {
    recognizer.isAvailable().then(setAvailable);
  }, []);

  useEffect(() => {
    if (isActive) {
      pulse.value = withRepeat(
        withSequence(withTiming(1.15, { duration: 400 }), withTiming(1, { duration: 400 })),
        -1,
        true,
      );
    } else {
      cancelAnimation(pulse);
      pulse.value = withTiming(1, { duration: 150 });
    }
  }, [isActive, pulse]);

  useEffect(() => {
    if (isActive) {
      // See D-M15 — staying mounted through the exit animation isn't a pure render-time
      // derivation of `isActive`.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPanelMounted(true);
      panelProgress.value = withTiming(1, { duration: 300 });
    } else if (panelMounted) {
      panelProgress.value = withTiming(0, { duration: 300 }, (finished) => {
        if (finished) runOnJS(setPanelMounted)(false);
      });
    }
  }, [isActive, panelMounted, panelProgress]);

  const micAnimatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));
  const panelAnimatedStyle = useAnimatedStyle(() => ({
    opacity: panelProgress.value,
    transform: [{ translateY: (1 - panelProgress.value) * 8 }],
  }));

  if (!available) {
    return null;
  }

  const micBackground = isActive ? theme.errorContainer : theme.primaryContainer;
  const micIconColor = isActive ? theme.onErrorContainer : theme.onPrimaryContainer;
  const caption =
    status === 'error'
      ? error?.message ?? 'Something went wrong.'
      : status === 'filling'
        ? 'Filling in your task…'
        : isActive
          ? 'Listening...'
          : 'Tap to speak';
  const captionColor = status === 'error' ? theme.error : isActive ? theme.primary : theme.outline;
  const panelLabel = status === 'filling' ? 'Filling in your task…' : 'Transcribing...';

  return (
    <View style={styles.container}>
      <Pressable onPress={toggle} accessibilityRole="button" accessibilityLabel="Voice input">
        <Animated.View style={[styles.micButton, micAnimatedStyle, { backgroundColor: micBackground }]}>
          <Icon name="mic" size={30} color={micIconColor} filled />
        </Animated.View>
      </Pressable>
      <ThemedText type="labelMd" style={[styles.caption, { color: captionColor }]}>
        {caption}
      </ThemedText>

      {panelMounted && (
        <Animated.View
          style={[
            styles.panel,
            panelAnimatedStyle,
            { backgroundColor: theme.surfaceContainerLow, borderColor: theme.outlineVariant },
          ]}
        >
          <ThemedText type="bodyMd" themeColor="onSurfaceVariant" style={styles.transcribingLabel}>
            {panelLabel}
          </ThemedText>
          <ThemedText type="bodyLg">{interimText}</ThemedText>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    gap: Spacing.sm,
  },
  micButton: {
    width: 64,
    height: 64,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  caption: {
    textAlign: 'center',
  },
  panel: {
    width: '100%',
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.md,
    gap: Spacing.xs,
    marginTop: Spacing.sm,
  },
  transcribingLabel: {
    fontStyle: 'italic',
  },
});
