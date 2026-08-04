import { useEffect } from 'react';
import { router } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { useAuthStore, initAuthListener } from '../src/hooks/useAuthStore';
import { useTheme } from '../src/theme/ThemeProvider';
import { initPurchases } from '../src/services/purchases';

export default function Index() {
  const theme = useTheme();
  const { session, initializing } = useAuthStore();

  useEffect(() => {
    initAuthListener();
  }, []);

  useEffect(() => {
    if (session?.user) {
      initPurchases(session.user.id);
    }
  }, [session?.user?.id]);

  useEffect(() => {
    if (initializing) return;
    router.replace(session ? '/(tabs)/home' : '/auth/welcome');
  }, [initializing, session]);

  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.colors.background,
      }}
    >
      <ActivityIndicator color={theme.colors.primary} />
    </View>
  );
}
