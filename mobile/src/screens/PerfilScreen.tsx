import { RefreshControl, StyleSheet, Text, View } from 'react-native';

import { useAuthStore } from '../auth/store';
import { BrandLogo, PixelAction, PixelCard, ProfileAvatar } from '../components/PixelUI';
import { QueryFeedback, queryTitleRow, WebRefreshAction } from '../components/QueryFeedback';
import { Screen } from '../components/Screen';
import { getProfile } from '../data/privateApi';
import { usePrivateQuery } from '../data/usePrivateQuery';
import { colors, layout, type } from '../theme';

export function PerfilScreen() {
  const user = useAuthStore((state) => state.session?.user);
  const logout = useAuthStore((state) => state.logout);
  const query = usePrivateQuery('perfil', getProfile);
  const { data } = query;
  const refresh = () => void query.refetch({ cancelRefetch: false });
  const profile = data && data.id_perfil > 0 ? data : undefined;
  const name = profile?.nombre_usuario.trim();

  if (!user) return null;

  return (
    <Screen refreshControl={(
      <RefreshControl
        refreshing={query.isRefetching}
        onRefresh={refresh}
        colors={[colors.accent]}
        tintColor={colors.accentSoft}
      />
    )}>
      <View style={styles.header}>
        <BrandLogo compact />
      </View>
      <View style={queryTitleRow}>
        <Text accessibilityRole="header" style={type.title}>Mi perfil</Text>
        <WebRefreshAction query={query} onRefresh={refresh} />
      </View>

      <QueryFeedback query={query} label="tu perfil" onRefresh={refresh} />

      <PixelCard>
        <View style={styles.identity}>
          <ProfileAvatar initials={(name || user.correo_electronico).slice(0, 2).toUpperCase()} />
          <View style={styles.identityText}>
            <Text style={type.section}>{name || 'Cuenta de Acadex'}</Text>
            {user.es_admin && <Text style={type.caption}>Administrador</Text>}
            {data?.id_perfil === 0 && <Text style={type.caption}>Aún no tienes un perfil guardado.</Text>}
          </View>
        </View>

        <View style={styles.detail}>
          <Text style={type.caption}>Correo electrónico</Text>
          <Text style={type.body}>{user.correo_electronico}</Text>
        </View>

        {!!profile?.telefono?.trim() && (
          <View style={styles.detail}>
            <Text style={type.caption}>Teléfono</Text>
            <Text style={type.body}>{profile.telefono}</Text>
          </View>
        )}

        {!!profile?.descripcion?.trim() && (
          <View style={styles.detail}>
            <Text style={type.caption}>Descripción</Text>
            <Text style={type.body}>{profile.descripcion}</Text>
          </View>
        )}
      </PixelCard>

      <PixelAction
        label="Cerrar sesión"
        variant="danger"
        icon="exit"
        onPress={() => void logout()}
      />
    </Screen>
  );
}
const styles = StyleSheet.create({
  header: { minHeight: layout.touchTarget, justifyContent: 'center' },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  identityText: { flex: 1, gap: 4 },
  detail: { borderTopColor: colors.border, borderTopWidth: 1, paddingTop: 12, gap: 4 },
});
