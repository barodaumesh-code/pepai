import { View, Pressable, StyleSheet } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeProvider';

// Maps each route name to its Feather icon — single source of truth,
// used by the floating dock below instead of relying on default
// React Navigation tab bar icon rendering (which is what showed up as
// unstyled placeholder markers before this component existed).
const ICONS: Record<string, keyof typeof Feather.glyphMap> = {
  home: 'home',
  inventory: 'package',
  log: 'droplet',
  calculators: 'percent',
  progress: 'trending-up',
  chat: 'message-circle',
  settings: 'settings',
};

// Fixed, known order — deliberately NOT derived from state.routes, because
// that array can be incompletely populated depending on lazy-mounting
// timing (this caused a real bug: only the Home icon rendering on first
// load). state.routeNames is the reliable, always-complete list.
const TAB_ORDER = ['home', 'inventory', 'log', 'calculators', 'progress', 'chat', 'settings'];

export function FloatingTabBar({ state, navigation }: BottomTabBarProps) {
  const theme = useTheme();

  return (
    <View pointerEvents="box-none" style={styles.wrap}>
      <View style={[styles.dock, { backgroundColor: theme.colors.ink }]}>
        {TAB_ORDER.filter((name) => state.routeNames.includes(name)).map((name) => {
          const isFocused = state.routeNames[state.index] === name;
          const iconName = ICONS[name] ?? 'circle';
          const matchingRoute = state.routes.find((r) => r.name === name);

          return (
            <Pressable
              key={name}
              onPress={() => {
                const event = navigation.emit({
                  type: 'tabPress',
                  target: matchingRoute?.key ?? name,
                  canPreventDefault: true,
                });
                if (!isFocused && !event.defaultPrevented) {
                  navigation.navigate(name);
                }
              }}
              style={[styles.item, isFocused && { backgroundColor: '#fff' }]}
            >
              <Feather
                name={iconName}
                size={17}
                color={isFocused ? theme.colors.ink : 'rgba(255,255,255,0.55)'}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 14,
  },
  dock: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderRadius: 26,
    paddingVertical: 10,
    paddingHorizontal: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.28,
    shadowRadius: 26,
    elevation: 8,
  },
  item: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
