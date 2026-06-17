'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { searchProviders } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';
import { useSearchFilters } from '@/stores/search-filters';

/** Provider search driven by the current Zustand filters. */
export function useProviderSearch() {
  const lat = useSearchFilters((s) => s.lat);
  const lng = useSearchFilters((s) => s.lng);
  const radiusKm = useSearchFilters((s) => s.radiusKm);
  const categoryId = useSearchFilters((s) => s.categoryId);

  const params = { lat, lng, radiusKm, categoryId };

  return useQuery({
    queryKey: queryKeys.providers.search(params),
    queryFn: () => searchProviders(params),
    placeholderData: keepPreviousData,
  });
}
