import { skipToken, useQuery } from '@tanstack/react-query';

import { AuthError } from '../auth/api';
import { useAuthStore } from '../auth/store';

export function usePrivateQuery<T>(
  resource: 'panel' | 'perfil',
  request: (token: string, signal: AbortSignal, userId: number) => Promise<T>,
) {
  const session = useAuthStore((state) => state.session);

  return useQuery({
    queryKey: [resource, session?.user.id_usuario],
    queryFn: session ? async ({ signal }) => {
      try {
        return await request(session.token, signal, session.user.id_usuario);
      } catch (error) {
        if (
          error instanceof AuthError && error.code === 'expired' &&
          !signal.aborted && useAuthStore.getState().session === session
        ) {
          void useAuthStore.getState().logout(true);
        }
        throw error;
      }
    } : skipToken,
  });
}
