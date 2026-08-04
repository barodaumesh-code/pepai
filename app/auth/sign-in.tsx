import { View, Text, TextInput, StyleSheet, Pressable, Alert } from 'react-native';
import { useState } from 'react';
import { router } from 'expo-router';
import { useTheme } from '../../src/theme/ThemeProvider';
import { signInWithEmail } from '../../src/services/auth';

export default function SignIn() {
  const theme = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSignIn() {
    setLoading(true);
    try {
      await signInWithEmail(email, password);
      router.replace('/(tabs)/home');
    } catch (err: any) {
      Alert.alert('Sign in failed', err.message ?? 'Check your credentials and try again');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
        Welcome back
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
        onPress={handleSignIn}
        disabled={loading}
      >
        <Text style={[styles.buttonText, { fontFamily: theme.fonts.extrabold }]}>
          {loading ? 'Signing in...' : 'Sign In'}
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
});
