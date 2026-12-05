import { QueryClientProvider } from '@tanstack/react-query';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator, type NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { useEffect } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuthStore } from '../auth/store';
import { PixelIcon } from '../components/PixelUI';
import { LoginScreen, RegisterScreen, SessionGateScreen } from '../screens/AuthScreens';
import { privateQueryClient } from '../data/queryClient';
import { PanelScreen } from '../screens/PanelScreen';
import { PerfilScreen } from '../screens/PerfilScreen';
import { colors, layout, navigationTheme, typefaces } from '../theme';
import type { AccountTabsParamList, RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<AccountTabsParamList>();

const stackOptions: NativeStackNavigationOptions = {
  headerShown: false,
  contentStyle: { backgroundColor: colors.background },
};

function AccountTabs() {
  const { bottom } = useSafeAreaInsets();

  return (
    <QueryClientProvider client={privateQueryClient}>
      <Tabs.Navigator
        initialRouteName="Panel"
        screenOptions={({ route }) => ({
          headerShown: false,
          sceneStyle: styles.scene,
          tabBarActiveTintColor: colors.accentSoft,
          tabBarInactiveTintColor: colors.muted,
          tabBarLabelPosition: 'below-icon',
          tabBarLabelStyle: styles.tabLabel,
          tabBarItemStyle: styles.tabItem,
          tabBarStyle: [styles.tabBar, { height: 52 + bottom }],
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.tabIcon, focused && styles.selectedIcon]}>
              <PixelIcon name={route.name === 'Panel' ? 'panel' : 'profile'} color={color} />
            </View>
          ),
        })}
      >
        <Tabs.Screen name="Panel" component={PanelScreen} />
        <Tabs.Screen name="Perfil" component={PerfilScreen} />
      </Tabs.Navigator>
    </QueryClientProvider>
  );
}

export function AppNavigator() {
  const phase = useAuthStore((state) => state.phase);
  const session = useAuthStore((state) => state.session);

  useEffect(() => {
    void useAuthStore.getState().restore();
  }, []);

  useEffect(() => {
    if (!session) return;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const checkExpiration = () => {
      if (timer !== undefined) clearTimeout(timer);
      if (useAuthStore.getState().session !== session) return;
      const remaining = session.expiresAt - Date.now();
      if (remaining <= 0) {
        void useAuthStore.getState().logout(true);
      } else {
        timer = setTimeout(checkExpiration, Math.min(remaining, 2_147_483_647));
      }
    };

    checkExpiration();
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') checkExpiration();
    });

    return () => {
      if (timer !== undefined) clearTimeout(timer);
      appState.remove();
    };
  }, [session]);

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator screenOptions={stackOptions}>
        {phase === 'active' ? (
          <Stack.Screen name="Cuenta" component={AccountTabs} />
        ) : phase === 'guest' || phase === 'signingIn' ? (
          <Stack.Group>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Registro" component={RegisterScreen} />
          </Stack.Group>
        ) : (
          <Stack.Screen name="Sesion" component={SessionGateScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
const styles = StyleSheet.create({
  scene: { backgroundColor: colors.background },
  tabBar: {
    backgroundColor: colors.background,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    elevation: 0,
  },
  tabIcon: {
    width: 36,
    height: 24,
    borderRadius: layout.controlRadius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedIcon: { backgroundColor: colors.violetTint },
  tabLabel: { fontFamily: typefaces.semibold, fontSize: 12, lineHeight: 16 },
  tabItem: { minHeight: layout.touchTarget },
});