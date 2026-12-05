import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';

import { AuthError } from '../auth/api';
import { colors, type } from '../theme';
import { PixelAction, PixelCard } from './PixelUI';

type QueryActivity = {
  isPending: boolean;
  isFetching: boolean;
  error: Error | null;
};

export function QueryFeedback({ query, label, onRefresh }: {
  query: QueryActivity;
  label: string;
  onRefresh: () => void;
}) {
  if (query.isPending) {
    return (
      <View style={styles.loading} accessibilityLiveRegion="polite">
        <ActivityIndicator color={colors.accentSoft} />
        <Text style={type.caption}>Cargando {label}…</Text>
      </View>
    );
  }

  if (!query.error) return null;

  return (
    <PixelCard>
      <View accessibilityRole="alert">
        <Text style={type.label}>No se pudo cargar {label}</Text>
        {query.error instanceof AuthError && <Text style={type.caption}>{query.error.message}</Text>}
      </View>
      <PixelAction
        label="Reintentar"
        variant="text"
        style={styles.retry}
        disabled={query.isFetching}
        onPress={onRefresh}
      />
    </PixelCard>
  );
}

export function WebRefreshAction({ query, onRefresh }: {
  query: QueryActivity;
  onRefresh: () => void;
}) {
  if (Platform.OS !== 'web' || query.isPending || query.error) return null;

  return (
    <PixelAction
      label={query.isFetching ? 'Actualizando…' : 'Actualizar'}
      variant="text"
      disabled={query.isFetching}
      onPress={onRefresh}
    />
  );
}

export const queryTitleRow = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' },
}).row;

const styles = StyleSheet.create({
  loading: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  retry: { alignSelf: 'flex-start', paddingLeft: 0 },
});
