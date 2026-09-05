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
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { ErrorBanner } from '@/components/ui/error-banner';
import { Icon } from '@/components/ui/icon';
import { TextField } from '@/components/ui/text-field';
import { ThemedText } from '@/components/ui/themed-text';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useTheme } from '@/hooks/use-theme';

function validateName(value: string): string | undefined {
  const trimmed = value.trim();
  if (trimmed.length < 1 || trimmed.length > 80) return 'Enter a name up to 80 characters.';
  return undefined;
}

function validateEmail(value: string): string | undefined {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address.';
  return undefined;
}

function validatePassword(value: string): string | undefined {
  if (value.length < 8) return 'Password must be at least 8 characters.';
  return undefined;
}

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
}

export default function SignUpScreen() {
  const theme = useTheme();
  const { signUp } = useAuth();
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [showSignInInstead, setShowSignInInstead] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  async function handleSubmit() {
    const errors: FieldErrors = {
      name: validateName(name),
      email: validateEmail(email),
      password: validatePassword(password),
    };
    setFieldErrors(errors);
    if (errors.name || errors.email || errors.password) return;

    setSubmitting(true);
    setFormError(null);
    setShowSignInInstead(false);

    try {
      await signUp({ name: name.trim(), email, password, acceptedTerms: true });
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setFieldErrors((prev) => ({ ...prev, email: 'That email is already registered.' }));
        setShowSignInInstead(true);
      } else if (err instanceof ApiError && err.status === 429) {
        setFormError('Too many attempts. Try again in a few minutes.');
      } else if (err instanceof ApiError && err.status !== 0 && err.status !== 408) {
        setFormError(err.message);
      } else {
        setFormError("Can't reach the server. Check your connection.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  const canSubmit = name.length > 0 && email.length > 0 && password.length > 0 && !submitting;

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
            <View style={styles.form}>
              <View style={[styles.appMark, { backgroundColor: theme.primaryContainer }]}>
                <Icon name="task_alt" size={36} color={theme.primary} filled />
              </View>

              <ThemedText type="headlineLgMobile" style={styles.centered}>
                Create Account
              </ThemedText>
              <ThemedText type="bodyMd" themeColor="onSurfaceVariant" style={styles.centered}>
                Join TaskTracker and start organizing your life.
              </ThemedText>

              {formError && <ErrorBanner message={formError} />}

              <View style={styles.fieldGroup}>
                <TextField
                  leadingIcon="person"
                  placeholder="Full Name"
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                  returnKeyType="next"
                  onBlur={() => setFieldErrors((prev) => ({ ...prev, name: validateName(name) }))}
                  onSubmitEditing={() => emailRef.current?.focus()}
                  error={fieldErrors.name}
                />
                <TextField
                  ref={emailRef}
                  leadingIcon="mail"
                  placeholder="Email address"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  returnKeyType="next"
                  onBlur={() => setFieldErrors((prev) => ({ ...prev, email: validateEmail(email) }))}
                  onSubmitEditing={() => passwordRef.current?.focus()}
                  error={fieldErrors.email}
                />
                {showSignInInstead && (
                  <Link href="/(auth)/sign-in">
                    <ThemedText type="labelMd" themeColor="primary">
                      Sign in instead
                    </ThemedText>
                  </Link>
                )}
                <TextField
                  ref={passwordRef}
                  leadingIcon="lock"
                  placeholder="Password"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  returnKeyType="go"
                  onBlur={() => setFieldErrors((prev) => ({ ...prev, password: validatePassword(password) }))}
                  onSubmitEditing={handleSubmit}
                  error={fieldErrors.password}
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
              </View>

              <ThemedText type="bodyMd" themeColor="onSurfaceVariant" style={[styles.centered, styles.terms]}>
                By signing up, you agree to our{' '}
                <Link href="/terms">
                  <ThemedText type="bodyMd" themeColor="primary" style={styles.bold}>
                    Terms and Conditions
                  </ThemedText>
                </Link>
              </ThemedText>

              <Button label="Sign Up" onPress={handleSubmit} disabled={!canSubmit} loading={submitting} />

              <View style={styles.footer}>
                <ThemedText type="bodyMd" themeColor="onSurfaceVariant">
                  Already have an account?{' '}
                </ThemedText>
                <Link href="/(auth)/sign-in">
                  <ThemedText type="bodyMd" themeColor="primary" style={styles.bold}>
                    Sign In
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
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.marginMobile,
    paddingVertical: Spacing.xl,
  },
  form: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', gap: Spacing.md },
  appMark: {
    width: 64,
    height: 64,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: Spacing.lg,
  },
  centered: { textAlign: 'center' },
  fieldGroup: { gap: Spacing.md },
  terms: { marginTop: Spacing.sm, marginBottom: Spacing.lg },
  footer: { flexDirection: 'row', justifyContent: 'center' },
  bold: { fontFamily: 'Inter_700Bold' },
});
