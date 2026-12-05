import { useState } from 'react';
import { turnstileHabilitado } from '../config/featureFlags';

export function useTurnstile() {
  const [token, setToken] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);

  return {
    token: token ?? undefined,
    listo: !turnstileHabilitado() || Boolean(token),
    intento,
    setToken,
    reiniciar: () => {
      setToken(null);
      setIntento((actual) => actual + 1);
    },
  };
}
