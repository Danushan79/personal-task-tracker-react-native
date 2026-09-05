import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { authApi } from '@/api/auth.api';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { TextField } from '@/components/ui/text-field';
import { ThemedText } from '@/components/ui/themed-text';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Stub (Q4, FR-1.5): no reset screen was designed. `POST /auth/forgot-password` always
// returns 202 and sends nothing — the affordance is what FR-1.5 requires, not a working reset.
export default function ForgotPasswordScreen() {
  const theme = useTheme();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit() {
    if (!email || submitting) return;
    setSubmitting(true);
    try {
      await authApi.forgotPassword({ email });
    } finally {
      setSubmitting(false);
      setSent(true);
    }
  }

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={[styles.appBar, { borderBottomColor: theme.outlineVariant }]}>
          <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back">
            <Icon name="arrow_back" size={24} color={theme.onSurface} />
          </Pressable>
          <ThemedText type="headlineMd">Forgot Password</ThemedText>
        </View>

        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.form}>
            {sent ? (
              <ThemedText type="bodyLg">
                If that email is registered, we&apos;ve sent a reset link. Check your inbox.
              </ThemedText>
            ) : (
              <>
                <ThemedText type="bodyMd" themeColor="onSurfaceVariant">
                  Enter your email and we&apos;ll send you a link to reset your password.
                </ThemedText>
                <TextField
                  leadingIcon="mail"
                  placeholder="Email Address"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  returnKeyType="go"
                  onSubmitEditing={handleSubmit}
                />
                <Button label="Send Reset Link" onPress={handleSubmit} disabled={!email} loading={submitting} />
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  safeArea: { flex: 1 },
  flex: { flex: 1 },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    height: 64,
    paddingHorizontal: Spacing.marginMobile,
    borderBottomWidth: 1,
  },
  form: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    padding: Spacing.marginMobile,
    gap: Spacing.md,
  },
});
