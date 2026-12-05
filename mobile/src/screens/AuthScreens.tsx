import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useEffect, useRef, useState } from 'react';
import { usePreventRemove } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ActivityIndicator, Keyboard, Linking, StyleSheet, Text, View } from 'react-native';

import { AuthError, loginSchema, postRegistration, registrationSchema, type Credentials, type Registration } from '../auth/api';
import { useAuthStore } from '../auth/store';
import { ConsentField, FormField } from '../components/FormField';
import { BrandLogo, PixelAction } from '../components/PixelUI';
import { Screen } from '../components/Screen';
import type { RootStackParamList } from '../navigation/types';
import { colors, type } from '../theme';

type LoginProps = NativeStackScreenProps<RootStackParamList, 'Login'>;
type RegisterProps = NativeStackScreenProps<RootStackParamList, 'Registro'>;

function AuthHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={styles.heading}>
      <BrandLogo />
      <View style={styles.headingCopy}>
        <Text accessibilityRole="header" style={[type.title, styles.centered]}>{title}</Text>
        <Text style={[type.caption, styles.centered]}>{subtitle}</Text>
      </View>
    </View>
  );
}

export function LoginScreen({ navigation, route }: LoginProps) {
  const login = useAuthStore((state) => state.login);
  const problem = useAuthStore((state) => state.problem);
  const signingIn = useAuthStore((state) => state.phase === 'signingIn');
  const { control, handleSubmit, setFocus } = useForm<Credentials>({
    defaultValues: { correo_electronico: '', contrasena: '' },
    resolver: zodResolver(loginSchema),
  });

  const submit = handleSubmit(async (credentials) => {
    if (route.params?.registrationComplete) navigation.setParams({ registrationComplete: undefined });
    Keyboard.dismiss();
    await login(credentials);
  });

  return (
    <Screen form>
      <View style={styles.loginHeading}>
        <AuthHeading
          title="Te damos la bienvenida"
          subtitle="Inicia sesión con tu cuenta de Acadex."
        />
      </View>

      <View style={styles.fields}>
        <Controller
          control={control}
          name="correo_electronico"
          render={({ field, fieldState }) => (
            <FormField
              label="Correo electrónico"
              icon="mail"
              placeholder="estudiante@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => setFocus('contrasena')}
              inputRef={field.ref}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              editable={!signingIn}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="contrasena"
          render={({ field, fieldState }) => (
            <FormField
              label="Contraseña"
              icon="lock"
              placeholder="Escribe tu contraseña"
              secureTextEntry
              returnKeyType="go"
              submitBehavior="submit"
              onSubmitEditing={() => void submit()}
              inputRef={field.ref}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              editable={!signingIn}
              error={fieldState.error?.message}
            />
          )}
        />
      </View>

      <View style={styles.actions}>
        {route.params?.registrationComplete && (
          <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.success}>
            Tu cuenta se creó correctamente. Ya puedes iniciar sesión.
          </Text>
        )}
        {problem && !route.params?.registrationComplete && (
          <Text accessibilityRole="alert" style={styles.error}>{problem.message}</Text>
        )}
        <PixelAction
          label={signingIn ? 'Iniciando sesión…' : 'Iniciar sesión'}
          icon="arrow"
          disabled={signingIn}
          onPress={() => void submit()}
        />
      </View>

      <View style={styles.registerLink}>
        <Text style={type.caption}>¿Primera vez aquí?</Text>
        <PixelAction
          label="Crear una cuenta"
          variant="text"
          accessibilityRole="link"
          style={styles.inlineLink}
          disabled={signingIn}
          onPress={() => {
            Keyboard.dismiss();
            if (route.params?.registrationComplete) navigation.setParams({ registrationComplete: undefined });
            navigation.navigate('Registro');
          }}
        />
      </View>
    </Screen>
  );
}

export function SessionGateScreen() {
  const phase = useAuthStore((state) => state.phase);
  const problem = useAuthStore((state) => state.problem);
  const restore = useAuthStore((state) => state.restore);
  const logout = useAuthStore((state) => state.logout);
  const restoringFailed = phase === 'restoreError';

  return (
    <Screen>
      <View style={styles.heading}>
        <BrandLogo />
        {problem ? (
          <Text accessibilityRole="alert" style={styles.error}>{problem.message}</Text>
        ) : (
          <>
            <ActivityIndicator color={colors.accentSoft} accessibilityLabel="Procesando sesión" />
            <Text style={type.caption}>{phase === 'clearing' ? 'Cerrando sesión…' : 'Verificando sesión…'}</Text>
          </>
        )}
      </View>
      {restoringFailed && <PixelAction label="Reintentar" onPress={() => void restore()} />}
      {(restoringFailed || phase === 'storageError') && (
        <PixelAction
          label={restoringFailed ? 'Cerrar sesión' : 'Reintentar cierre de sesión'}
          variant="danger"
          icon="exit"
          onPress={() => void logout()}
        />
      )}
    </Screen>
  );
}

const registrationConsents = [
  {
    name: 'acepta_tratamiento_datos',
    label: 'Leí la política y autorizo el tratamiento de mis datos para operar mi cuenta.',
    linkLabel: 'Política de tratamiento de datos',
    url: 'https://acadex-2r2.pages.dev/politica-privacidad',
  },
  {
    name: 'confirma_aviso_almacenamiento',
    label: 'Confirmo que leí el aviso de cookies y almacenamiento local.',
    linkLabel: 'Aviso de cookies y almacenamiento local',
    url: 'https://acadex-2r2.pages.dev/politica-cookies',
  },
] as const;

export function RegisterScreen({ navigation }: RegisterProps) {
  const submitting = useRef(false);
  const retryAt = useRef(0);
  const [registrationComplete, setRegistrationComplete] = useState(false);
  const [policyError, setPolicyError] = useState(false);
  const {
    control,
    handleSubmit,
    setFocus,
    setError,
    clearErrors,
    formState: { isSubmitting, errors },
  } = useForm<Registration>({
    defaultValues: {
      nombre_usuario: '',
      correo_electronico: '',
      contrasena: '',
      confirmacion: '',
      acepta_tratamiento_datos: false,
      confirma_aviso_almacenamiento: false,
    },
    resolver: zodResolver(registrationSchema),
  });

  usePreventRemove(isSubmitting, () => {});

  useEffect(() => {
    if (registrationComplete && !isSubmitting) {
      navigation.popTo('Login', { registrationComplete: true });
    }
  }, [isSubmitting, navigation, registrationComplete]);

  async function submitRegistration(registration: Registration) {
    Keyboard.dismiss();
    try {
      await postRegistration(registration);
      setRegistrationComplete(true);
    } catch (error) {
      if (error instanceof AuthError) {
        retryAt.current = error.retryAt ?? 0;
        setError('root', { message: error.message });
      } else {
        setError('root', { message: 'Acadex no pudo completar el registro. Inténtalo de nuevo.' });
      }
    }
  }

  function createAccount() {
    if (submitting.current || registrationComplete || retryAt.current > Date.now()) return;
    submitting.current = true;
    clearErrors('root');
    void handleSubmit(submitRegistration)().finally(() => {
      submitting.current = false;
    });
  }

  async function openPolicy(url: string) {
    setPolicyError(false);
    try {
      await Linking.openURL(url);
    } catch {
      setPolicyError(true);
    }
  }

  return (
    <Screen form>
      <PixelAction
        label="Volver a inicio"
        variant="text"
        icon="back"
        style={styles.back}
        disabled={isSubmitting}
        onPress={() => {
          Keyboard.dismiss();
          navigation.goBack();
        }}
      />
      <AuthHeading title="Crea tu cuenta" subtitle="Regístrate para acceder a Acadex." />

      <View style={styles.fields}>
        <Controller
          control={control}
          name="nombre_usuario"
          render={({ field, fieldState }) => (
            <FormField
              label="Nombre de usuario"
              icon="profile"
              placeholder="estudiante"
              autoCapitalize="none"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => setFocus('correo_electronico')}
              inputRef={field.ref}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              editable={!isSubmitting}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="correo_electronico"
          render={({ field, fieldState }) => (
            <FormField
              label="Correo electrónico"
              icon="mail"
              placeholder="estudiante@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => setFocus('contrasena')}
              inputRef={field.ref}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              editable={!isSubmitting}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="contrasena"
          render={({ field, fieldState }) => (
            <FormField
              label="Contraseña"
              icon="lock"
              placeholder="Al menos 8 caracteres"
              secureTextEntry
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => setFocus('confirmacion')}
              inputRef={field.ref}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              editable={!isSubmitting}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="confirmacion"
          render={({ field, fieldState }) => (
            <FormField
              label="Confirmar contraseña"
              icon="lock"
              placeholder="Repite la contraseña"
              secureTextEntry
              returnKeyType="done"
              submitBehavior="blurAndSubmit"
              inputRef={field.ref}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              editable={!isSubmitting}
              error={fieldState.error?.message}
            />
          )}
        />
      </View>

      <View style={styles.consents}>
        <Text accessibilityRole="header" style={type.label}>Privacidad y datos</Text>
        {registrationConsents.map(({ name, label, linkLabel, url }) => (
          <Controller
            key={name}
            control={control}
            name={name}
            render={({ field, fieldState }) => (
              <View>
                <PixelAction
                  label={linkLabel}
                  variant="text"
                  accessibilityRole="link"
                  style={styles.policyLink}
                  onPress={() => void openPolicy(url)}
                />
                <ConsentField
                  label={label}
                  checked={field.value}
                  disabled={isSubmitting}
                  onPress={() => field.onChange(!field.value)}
                />
                {fieldState.error && (
                  <Text accessibilityRole="alert" style={styles.error}>{fieldState.error.message}</Text>
                )}
              </View>
            )}
          />
        ))}
        {policyError && (
          <Text accessibilityRole="alert" style={styles.error}>No se pudo abrir el aviso. Inténtalo de nuevo.</Text>
        )}
        <Text style={type.caption}>
          Los avisos oficiales son borradores del prototipo. Al iniciar sesión, Android guarda la sesión en el
          almacenamiento seguro del dispositivo. Esta app en el navegador mantiene la sesión en memoria.
        </Text>
      </View>

      <View style={styles.actions}>
        {errors.root?.message && (
          <Text accessibilityRole="alert" style={styles.error}>{errors.root.message}</Text>
        )}
        <PixelAction
          label={isSubmitting ? 'Creando cuenta…' : 'Crear cuenta'}
          disabled={isSubmitting || registrationComplete}
          onPress={createAccount}
        />
        {isSubmitting && <ActivityIndicator color={colors.accentSoft} accessibilityLabel="Creando cuenta" />}
      </View>
    </Screen>
  );
}


const styles = StyleSheet.create({
  heading: { alignItems: 'center', gap: 12 },
  headingCopy: { gap: 4 },
  loginHeading: { paddingTop: 16 },
  centered: { textAlign: 'center' },
  fields: { gap: 12 },
  actions: { gap: 8 },
  error: { ...type.caption, color: colors.coral, textAlign: 'center' },
  success: { ...type.caption, color: colors.mint, textAlign: 'center' },
  consents: { borderTopWidth: 1, borderColor: colors.border, paddingTop: 12, gap: 4 },
  policyLink: { alignSelf: 'flex-start', paddingLeft: 4 },
  registerLink: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    columnGap: 8,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  inlineLink: { paddingHorizontal: 4 },
  back: { alignSelf: 'flex-start', marginTop: -8, marginBottom: -12, paddingLeft: 0 },
});