import { useEffect, useState, type ReactNode } from 'react';
import { Dimensions, Modal, Pressable, StyleSheet } from 'react-native';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const SCREEN_HEIGHT = Dimensions.get('window').height;

export interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Reanimated slide-up over a 40% scrim — delete confirm, repeat picker, overflow menus
 * (DESIGN_SYSTEM.md §5, §6). `Modal`'s `onRequestClose` gives the Android hardware back
 * button dismissal for free, ahead of it navigating away.
 */
export function BottomSheet({ visible, onClose, children }: BottomSheetProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const translateY = useSharedValue(SCREEN_HEIGHT);
  const scrimOpacity = useSharedValue(0);
  const [mounted, setMounted] = useState(visible);

  useEffect(() => {
    if (visible) {
      // Deliberate: this effect exists specifically to keep the Modal mounted through the
      // exit animation before actually unmounting it, which is not representable as a
      // pure render-time derivation from `visible` alone.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMounted(true);
      translateY.value = withTiming(0, { duration: 300 });
      scrimOpacity.value = withTiming(0.4, { duration: 300 });
    } else if (mounted) {
      translateY.value = withTiming(SCREEN_HEIGHT, { duration: 300 });
      scrimOpacity.value = withTiming(0, { duration: 300 }, (finished) => {
        if (finished) runOnJS(setMounted)(false);
      });
    }
  }, [visible, mounted, translateY, scrimOpacity]);

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }] }));
  const scrimStyle = useAnimatedStyle(() => ({ opacity: scrimOpacity.value }));

  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Animated.View style={[styles.scrim, scrimStyle]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Dismiss" />
      </Animated.View>
      <Animated.View
        style={[
          styles.sheet,
          sheetStyle,
          { backgroundColor: theme.surfaceContainerHighest, paddingBottom: Spacing.lg + insets.bottom },
        ]}
      >
        {children}
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000',
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.lg,
  },
});
