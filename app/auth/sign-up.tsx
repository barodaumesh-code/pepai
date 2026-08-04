import { View, Text, TextInput, StyleSheet, Pressable, Alert, Platform } from 'react-native';
import { useState } from 'react';
import { router } from 'expo-router';
import * as AppleAuthentication from 'expo-apple-authentication';
import { useTheme } from '../../src/theme/ThemeProvider';
import { signUpWithEmail, signInWithApple } from '../../src/services/auth';

export default function SignUp() {
  const theme = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSignUp() {
    setLoading(true);
    try {
      const data = await signUpWithEmail(email, password);
      if (data.session) {
        // Session created immediately — email confirmation is off in this
        // Supabase project, or this account already existed and was
        // auto-confirmed. Safe to go straight in.
        router.replace('/(tabs)/home');
      } else {
        // Supabase created the account but returned no session — this is
        // the normal, expected outcome when "Confirm email" is enabled
        // (the default for new Supabase projects). Do NOT navigate to
        // Home in this state; there is no real session yet, and doing so
        // previously caused a broken "signed in with no data" screen.
        Alert.alert(
          'Check your email',
          "We've sent a confirmation link to your email. Verify it, then come back and sign in.",
          [{ text: 'OK', onPress: () => router.replace('/auth/sign-in') }]
        );
      }
    } catch (err: any) {
      Alert.alert('Sign up failed', err.message ?? 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  async function handleAppleSignIn() {
    try {
      await signInWithApple();
      router.replace('/(tabs)/home');
    } catch (err: any) {
      if (err.code !== 'ERR_REQUEST_CANCELED') {
        Alert.alert('Apple sign-in failed', err.message ?? 'Something went wrong');
      }
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
        Create your account
      </Text>

      <TextInput
        placeholder="Email"
        placeholderTextColor={theme.colors.textMuted}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        style={[styles.input, theme.shadow, { color: theme.colors.ink }]}
      />
      <TextInput
        placeholder="Password"
        placeholderTextColor={theme.colors.textMuted}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={[styles.input, theme.shadow, { color: theme.colors.ink }]}
      />

      <Pressable
        style={[styles.button, { backgroundColor: theme.colors.primary }]}
        onPress={handleSignUp}
        disabled={loading}
      >
        <Text style={[styles.buttonText, { fontFamily: theme.fonts.extrabold }]}>
          {loading ? 'Creating account...' : 'Sign Up'}
        </Text>
      </Pressable>

      {Platform.OS === 'ios' && (
        <AppleAuthentication.AppleAuthenticationButton
          buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_UP}
          buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
          cornerRadius={18}
          style={styles.appleButton}
          onPress={handleAppleSignIn}
        />
      )}

      <Pressable onPress={() => router.push('/auth/sign-in')}>
        <Text style={{ color: theme.colors.textMuted, textAlign: 'center', fontFamily: theme.fonts.semibold, fontSize: 12.5 }}>
          Already have an account?{' '}
          <Text style={{ color: theme.colors.primaryDeep, fontFamily: theme.fonts.extrabold }}>Sign in</Text>
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 16, gap: 14 },
  title: { fontSize: 21, marginBottom: 12 },
  input: { backgroundColor: '#fff', borderRadius: 16, padding: 14, fontSize: 14 },
  button: { paddingVertical: 16, borderRadius: 18, marginTop: 8 },
  buttonText: { color: '#093225', textAlign: 'center', fontSize: 14 },
  appleButton: { height: 50, marginTop: 4, borderRadius: 18 },
});
