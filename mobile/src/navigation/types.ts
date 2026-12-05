import type { NavigatorScreenParams } from '@react-navigation/native';

export type AccountTabsParamList = {
  Panel: undefined;
  Perfil: undefined;
};

export type RootStackParamList = {
  Login: { registrationComplete?: true } | undefined;
  Registro: undefined;
  Sesion: undefined;
  Cuenta: NavigatorScreenParams<AccountTabsParamList> | undefined;
};