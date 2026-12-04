import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { initialWindowMetrics, SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { AppNavigator } from './src/navigation/AppNavigator';
import { colors, typefaces } from './src/theme';

const fonts = {
  [typefaces.display]: require('./assets/fonts/PressStart2P-Regular.ttf'),
  [typefaces.body]: require('./assets/fonts/Inter-Regular.ttf'),
  [typefaces.semibold]: require('./assets/fonts/Inter-SemiBold.ttf'),
};

export default function App() {
  const [loaded, fontError] = useFonts(fonts);

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics} style={styles.root}>
      <StatusBar style="light" />
      <SafeAreaView edges={['left', 'right']} style={styles.safeArea}>
        {loaded ? (
          <AppNavigator />
        ) : (
          <View style={styles.loading}>
            {fontError ? (
              <Text style={styles.message}>No se pudieron cargar las fuentes de Acadex.</Text>
            ) : (
              <ActivityIndicator color={colors.accentSoft} accessibilityLabel="Cargando Acadex" />
            )}
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  safeArea: { flex: 1 },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  message: { color: colors.ink, textAlign: 'center' },
});