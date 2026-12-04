import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuthStore } from '../auth/store';
import { BrandLogo, PixelCard, PixelIcon, ProfileAvatar } from '../components/PixelUI';
import { QueryFeedback, queryTitleRow, WebRefreshAction } from '../components/QueryFeedback';
import { screenContent } from '../components/Screen';
import { getPanel, type PanelProgress, type PanelTask } from '../data/privateApi';
import { usePrivateQuery } from '../data/usePrivateQuery';
import type { AccountTabsParamList } from '../navigation/types';
import { colors, layout, type } from '../theme';

type Props = BottomTabScreenProps<AccountTabsParamList, 'Panel'>;

const progressBlocks = 8;

function ProgressCard({ progress }: { progress: PanelProgress | null }) {
  const total = progress?.total ?? 0;
  const completed = progress?.completadas ?? 0;
  const filledBlocks = total > 0 ? Math.floor(progressBlocks * completed / total) : 0;

  return (
    <PixelCard>
      <View style={styles.progressHeading}>
        <Text accessibilityRole="header" style={type.section}>Progreso</Text>
        {total > 0 && <Text style={styles.progressValue}>{completed}/{total}</Text>}
      </View>
      {total > 0 ? (
        <>
          <View
            accessibilityRole="progressbar"
            accessibilityLabel="Tareas completadas"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={Math.min(total, completed)}
            style={styles.track}
          >
            {Array.from({ length: progressBlocks }, (_, index) => (
              <View key={index} style={[styles.block, index < filledBlocks && styles.filledBlock]} />
            ))}
          </View>
          <Text style={type.caption}>Tareas completadas</Text>
        </>
      ) : (
        <Text style={type.caption}>
          {progress ? 'Aún no tienes tareas registradas.' : 'Aún no hay datos de progreso.'}
        </Text>
      )}
      {!!progress?.dias.length && (
        <View style={styles.section}>
          <Text style={type.label}>Actividad semanal</Text>
          <View style={styles.days}>
            {progress.dias.map((day) => (
              <View key={day.dia} style={styles.day}>
                <Text style={[type.caption, day.actual && styles.currentDay]}>{day.dia}</Text>
                <Text style={type.label}>{day.cantidad}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </PixelCard>
  );
}

function PriorityCard({ task }: { task: PanelTask }) {
  return (
    <PixelCard accent style={styles.priorityCard}>
      <View style={styles.taskIcon}>
        <PixelIcon name="book" color={colors.accentSoft} />
      </View>
      <View style={styles.taskCopy}>
        <Text style={type.label}>{task.titulo}</Text>
        {!!task.etiqueta && <Text style={type.caption}>{task.etiqueta}</Text>}
        {!!task.descripcion && <Text style={type.caption}>{task.descripcion}</Text>}
      </View>
      {!!task.fechaVencimiento && <Text style={styles.priorityDue}>{task.fechaVencimiento}</Text>}
    </PixelCard>
  );
}

function UpcomingTask({ task }: { task: PanelTask }) {
  return (
    <View style={styles.task}>
      <View style={styles.taskCopy}>
        <Text style={type.label}>{task.titulo}</Text>
        {!!task.etiqueta && <Text style={type.caption}>{task.etiqueta}</Text>}
      </View>
      {!!task.fechaVencimiento && <Text style={type.caption}>{task.fechaVencimiento}</Text>}
    </View>
  );
}

export function PanelScreen({ navigation }: Props) {
  const { top } = useSafeAreaInsets();
  const email = useAuthStore((state) => state.session?.user.correo_electronico);
  const query = usePrivateQuery('panel', getPanel);
  const { data } = query;
  const refresh = () => void query.refetch({ cancelRefetch: false });

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={[screenContent, styles.listContent, { paddingTop: top + 16 }]}
      data={data?.proximasTareas}
      keyExtractor={(task) => String(task.id)}
      renderItem={({ item }) => <UpcomingTask task={item} />}
      onRefresh={refresh}
      refreshing={query.isRefetching}
      ListHeaderComponent={(
        <View style={styles.listHeader}>
          <View style={styles.header}>
            <BrandLogo compact />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Abrir perfil"
              onPress={() => navigation.navigate('Perfil')}
              style={({ pressed }) => [styles.profileButton, pressed && styles.profilePressed]}
            >
              <ProfileAvatar initials={email?.slice(0, 2).toUpperCase() ?? ''} compact />
            </Pressable>
          </View>

          <View style={queryTitleRow}>
            <Text accessibilityRole="header" style={type.title}>Hola</Text>
            <WebRefreshAction query={query} onRefresh={refresh} />
          </View>

          <QueryFeedback query={query} label="tu panel" onRefresh={refresh} />

          {data && (
            <>
              <ProgressCard progress={data.progreso} />

              <View style={styles.section}>
                <Text accessibilityRole="header" style={type.section}>Tarea prioritaria</Text>
                {data.tareaPrioritaria ? <PriorityCard task={data.tareaPrioritaria} /> : (
                  <Text style={type.caption}>No tienes tareas prioritarias.</Text>
                )}
              </View>

              <Text accessibilityRole="header" style={[type.section, styles.upcomingHeading]}>
                Próximas tareas
              </Text>
            </>
          )}
        </View>
      )}
      ListEmptyComponent={data ? <Text style={styles.empty}>No tienes próximas tareas.</Text> : undefined}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  listContent: { gap: 0, paddingBottom: 24 },
  listHeader: { gap: 20 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  profileButton: {
    minWidth: layout.touchTarget,
    minHeight: layout.touchTarget,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profilePressed: { opacity: 0.8 },
  progressHeading: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  progressValue: { ...type.pixel, color: colors.mint, fontSize: 14, lineHeight: 24 },
  track: { flexDirection: 'row', gap: 4 },
  block: { flex: 1, height: 8, backgroundColor: colors.panelAlt },
  filledBlock: { backgroundColor: colors.mint },
  section: { gap: 8 },
  days: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  day: { flexGrow: 1, minWidth: 28, alignItems: 'center' },
  currentDay: { color: colors.mint },
  priorityCard: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  taskIcon: {
    width: 32,
    height: 32,
    borderRadius: layout.controlRadius,
    backgroundColor: colors.violetTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskCopy: { flex: 1, minWidth: 96, gap: 4 },
  upcomingHeading: { borderBottomWidth: 1, borderColor: colors.border, paddingBottom: 8 },
  empty: { ...type.caption, paddingTop: 12 },
  task: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  priorityDue: { ...type.label, color: colors.coral },
});
