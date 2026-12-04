import { create } from 'zustand';
import { privateQueryClient } from '../data/queryClient';
import { apiOrigin, AuthError, getAccount, postLogin, type Account, type Credentials } from './api';
import { deleteSession, readSession, saveSession } from './storage';

type Session = { user: Account; token: string; expiresAt: number };
type Problem = { message: string; retryAt?: number };
type AuthStore = {
  phase: 'boot' | 'restoring' | 'restoreError' | 'guest' | 'signingIn' |
    'active' | 'clearing' | 'storageError';
  session: Session | null;
  problem: Problem | null;
  login: (credentials: Credentials) => Promise<void>;
  restore: () => Promise<void>;
  logout: (expired?: boolean) => Promise<void>;
};

const expired = {
  message: 'Tu sesión venció o dejó de ser válida. Inicia sesión de nuevo.',
};
const storageError = {
  message: 'No se pudo borrar la sesión del dispositivo. Intenta cerrar sesión de nuevo.',
};

function expiration(token: string) {
  const parts = token.split('.');
  if (parts.length !== 3 || parts.some((part) => !/^[\w-]+$/.test(part))) return 0;

  try {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    let text = '';
    let buffer = 0;
    let bits = 0;
    for (const digit of parts[1]) {
      buffer = (buffer << 6) | alphabet.indexOf(digit);
      bits += 6;
      if (bits >= 8) {
        bits -= 8;
        text += String.fromCharCode((buffer >>> bits) & 255);
      }
    }
    const { exp } = JSON.parse(text);
    return typeof exp === 'number' && Number.isSafeInteger(exp * 1000) ? exp * 1000 : 0;
  } catch {
    return 0;
  }
}

async function verifySession(token: string): Promise<Session> {
  // The claim is used as a timer. The API verifies the signature and the account.
  const expiresAt = expiration(token);
  if (expiresAt <= Date.now()) throw new AuthError('expired', expired.message);
  const user = await getAccount(token);
  if (expiresAt <= Date.now()) throw new AuthError('expired', expired.message);
  return { user, token, expiresAt };
}

function problemFor(error: unknown): Problem {
  return error instanceof AuthError
    ? { message: error.message, retryAt: error.retryAt }
    : { message: 'No se pudo acceder a la sesión guardada en este dispositivo.' };
}

function retrySeconds(retryAt?: number) {
  return Math.max(0, Math.ceil(((retryAt ?? 0) - Date.now()) / 1000));
}

export const useAuthStore = create<AuthStore>()((set, get) => {
  async function clearSession(problem: Problem | null) {
    set({ phase: 'clearing', session: null, problem: null });
    try {
      await deleteSession();
      set({ phase: 'guest', problem });
    } catch {
      set({ phase: 'storageError', problem: storageError });
    }
  }

  return {
    phase: 'boot',
    session: null,
    problem: null,

    async login(credentials) {
      if (get().phase !== 'guest' || retrySeconds(get().problem?.retryAt) > 0) return;

      set({ phase: 'signingIn', problem: null });
      try {
        const token = await postLogin(credentials);
        const session = await verifySession(token);
        await saveSession(apiOrigin(), token);
        if (session.expiresAt <= Date.now()) {
          await clearSession(expired);
          return;
        }
        set({ phase: 'active', session });
      } catch (error) {
        set({ phase: 'guest', problem: problemFor(error) });
      }
    },

    async restore() {
      const { phase, problem } = get();
      if (
        (phase !== 'boot' && phase !== 'restoreError') ||
        retrySeconds(problem?.retryAt) > 0
      ) return;

      set({ phase: 'restoring', problem: null });
      try {
        const saved = await readSession();
        if (!saved) {
          set({ phase: 'guest' });
          return;
        }
        if (saved.origin !== apiOrigin()) {
          await clearSession(null);
          return;
        }
        const session = await verifySession(saved.token);
        set({ phase: 'active', session });
      } catch (error) {
        if (error instanceof AuthError && error.code === 'expired') {
          await clearSession(expired);
        } else {
          set({ phase: 'restoreError', problem: problemFor(error) });
        }
      }
    },

    async logout(wasExpired = false) {
      const { phase } = get();
      if (phase !== 'active' && phase !== 'restoreError' && phase !== 'storageError') return;
      await clearSession(wasExpired ? expired : null);
    },
  };
});

useAuthStore.subscribe((state, previous) => {
  if (state.session !== previous.session) privateQueryClient.clear();
});
