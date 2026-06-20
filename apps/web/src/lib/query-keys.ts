import type { ProviderSearchParams } from './api-client';

/** Centralized TanStack Query keys — never construct keys ad hoc in components. */
export const queryKeys = {
  currentUser: ['auth', 'me'] as const,
  categories: ['categories'] as const,
  providers: {
    search: (params: ProviderSearchParams) =>
      ['providers', 'search', params] as const,
    detail: (id: string) => ['providers', 'detail', id] as const,
  },
};
