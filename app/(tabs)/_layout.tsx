import { Tabs } from 'expo-router';
import { useTheme } from '../../src/theme/ThemeProvider';
import { FloatingTabBar } from '../../src/components/FloatingTabBar';

export default function TabsLayout() {
  const theme = useTheme();
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        // Nested subscreens (add-compound, log-dose, create-schedule, etc.)
        // are NOT declared below, so they inherit these defaults and keep
        // a native back button — only the 7 root tab screens override
        // headerShown to false, matching the wireframe's headerless
        // list/hero screens.
        headerStyle: { backgroundColor: theme.colors.background },
        headerTintColor: theme.colors.ink,
        headerShadowVisible: false,
        sceneContainerStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <Tabs.Screen name="home" options={{ title: 'Home', headerShown: false }} />
      <Tabs.Screen name="inventory" options={{ title: 'Inventory', headerShown: false }} />
      <Tabs.Screen name="log" options={{ title: 'Log', headerShown: false }} />
      <Tabs.Screen name="calculators" options={{ title: 'Calculators', headerShown: false }} />
      <Tabs.Screen name="progress" options={{ title: 'Progress', headerShown: false }} />
      <Tabs.Screen name="chat" options={{ title: 'Assistant', headerShown: false }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', headerShown: false }} />
    </Tabs>
  );
}
