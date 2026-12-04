import { QueryClient } from '@tanstack/react-query';

export const privateQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: false,
      networkMode: 'always',
    },
  },
});
