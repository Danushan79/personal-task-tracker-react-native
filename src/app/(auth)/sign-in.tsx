import { Link } from 'expo-router';
import { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ApiError } from '@/api/client';
import { AuthTopBar } from '@/components/auth/auth-top-bar';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { ErrorBanner } from '@/components/ui/error-banner';
import { Icon } from '@/components/ui/icon';
import { TextField } from '@/components/ui/text-field';
import { ThemedText } from '@/components/ui/themed-text';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useTheme } from '@/hooks/use-theme';

function messageForError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return 'Incorrect email or password.';
    if (error.status === 429) return 'Too many attempts. Try again in a few minutes.';
    if (error.status === 0 || error.status === 408) {
      return "Can't reach the server. Check your connection.";
    }
    return error.message;
  }
  return "Can't reach the server. Check your connection.";
}

export default function SignInScreen() {
  const theme = useTheme();
  const { signIn } = useAuth();
  const passwordRef = useRef<TextInput>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = email.length > 0 && password.length > 0 && !submitting;

  async function handleSubmit() {
    if (!canSubmit) return;

    setSubmitting(true);
    setError(null);

    try {
      await signIn({ email, password });
    } catch (err) {
      setError(messageForError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <AuthTopBar />
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.form}>
              <ThemedText type="headlineLgMobile" style={styles.centered}>
                Welcome Back
              </ThemedText>
              <ThemedText type="bodyMd" themeColor="onSurfaceVariant" style={[styles.centered, styles.subheading]}>
                Sign in to continue managing your tasks.
              </ThemedText>

              {error && <ErrorBanner message={error} />}

              <View style={styles.fieldGroup}>
                <TextField
                  leadingIcon="mail"
                  placeholder="Email Address"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  returnKeyType="next"
                  onSubmitEditing={() => passwordRef.current?.focus()}
                />
                <TextField
                  ref={passwordRef}
                  leadingIcon="lock"
                  placeholder="Password"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  returnKeyType="go"
                  onSubmitEditing={handleSubmit}
                  trailing={
                    <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={8}>
                      <Icon
                        name={showPassword ? 'visibility' : 'visibility_off'}
                        size={20}
                        color={theme.onSurfaceVariant}
                      />
                    </Pressable>
                  }
                />

                <Link href="/(auth)/forgot-password" style={styles.forgotLink}>
                  <ThemedText type="labelMd" themeColor="primary">
                    Forgot Password?
                  </ThemedText>
                </Link>
              </View>

              <Button
                label="Sign In"
                onPress={handleSubmit}
                disabled={!canSubmit}
                loading={submitting}
                trailingIcon={<Icon name="arrow_forward" size={18} color={theme.onPrimary} />}
              />

              <View style={styles.footer}>
                <ThemedText type="bodyMd" themeColor="onSurfaceVariant">
                  Don&apos;t have an account?{' '}
                </ThemedText>
                <Link href="/(auth)/sign-up">
                  <ThemedText type="bodyMd" themeColor="primary" style={styles.bold}>
                    Sign Up
                  </ThemedText>
                </Link>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  safeArea: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: Spacing.marginMobile },
  form: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', gap: Spacing.md },
  centered: { textAlign: 'center' },
  subheading: { marginBottom: Spacing.xl },
  fieldGroup: { gap: Spacing.md },
  forgotLink: { alignSelf: 'flex-end' },
  footer: { flexDirection: 'row', justifyContent: 'center' },
  bold: { fontFamily: 'Inter_700Bold' },
});
