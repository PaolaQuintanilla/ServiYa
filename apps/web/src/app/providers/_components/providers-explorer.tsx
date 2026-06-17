'use client';

import { useEffect } from 'react';
import type { ServiceCategoryTree } from '@a-la-orden/shared-types';
import { useSearchFilters } from '@/stores/search-filters';
import { useProviderSearch } from '@/hooks/use-provider-search';
import { SearchFiltersPanel } from './search-filters-panel';
import { ProviderResultsList } from './provider-results-list';
import { ProviderMap } from './provider-map';

interface ProvidersExplorerProps {
  categories: ServiceCategoryTree[];
  initialCategoryId?: string;
}

export function ProvidersExplorer({
  categories,
  initialCategoryId,
}: ProvidersExplorerProps) {
  const init = useSearchFilters((s) => s.init);
  const lat = useSearchFilters((s) => s.lat);
  const lng = useSearchFilters((s) => s.lng);

  // Seed the store from the URL once (and when the URL category changes).
  useEffect(() => {
    init({ categoryId: initialCategoryId });
  }, [init, initialCategoryId]);

  const { data, isPending, isError, error } = useProviderSearch();
  const providers = data?.items ?? [];

  return (
    <div className="mt-6 flex flex-col gap-4">
      <SearchFiltersPanel categories={categories} />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="order-2 h-[420px] lg:order-1 lg:sticky lg:top-4 lg:h-[640px]">
          <ProviderMap providers={providers} center={{ lat, lng }} />
        </div>
        <div className="order-1 lg:order-2">
          <ProviderResultsList
            providers={providers}
            total={data?.total ?? 0}
            isPending={isPending}
            isError={isError}
            error={error}
          />
        </div>
      </div>
    </div>
  );
}
