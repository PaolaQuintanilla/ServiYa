'use client';

import Link from 'next/link';
import { Star, MapPin, Briefcase } from 'lucide-react';
import type { ProviderSummary } from '@a-la-orden/shared-types';
import { useSearchFilters } from '@/stores/search-filters';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

interface ProviderResultsListProps {
  providers: ProviderSummary[];
  total: number;
  isPending: boolean;
  isError: boolean;
  error: unknown;
}

export function ProviderResultsList({
  providers,
  total,
  isPending,
  isError,
  error,
}: ProviderResultsListProps) {
  if (isPending) {
    return (
      <div className="flex flex-col gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-6 text-sm text-destructive">
        Couldn’t load providers:{' '}
        {error instanceof Error ? error.message : 'unknown error'}
      </div>
    );
  }

  if (providers.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
        No providers found here. Try a larger radius or a different category.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        {total} provider{total === 1 ? '' : 's'} found
      </p>
      {providers.map((p) => (
        <ProviderCard key={p.id} provider={p} />
      ))}
    </div>
  );
}

function ProviderCard({ provider }: { provider: ProviderSummary }) {
  const setHoveredProvider = useSearchFilters((s) => s.setHoveredProvider);
  const hoveredProviderId = useSearchFilters((s) => s.hoveredProviderId);
  const active = hoveredProviderId === provider.id;

  return (
    <Link
      href={`/providers/${provider.id}`}
      onMouseEnter={() => setHoveredProvider(provider.id)}
      onMouseLeave={() => setHoveredProvider(undefined)}
    >
      <Card
        className={
          active ? 'border-primary/60 bg-muted/40 transition-colors' : 'transition-colors'
        }
      >
        <CardContent className="flex items-start justify-between gap-4 p-4">
          <div className="min-w-0">
            <p className="truncate font-medium">{provider.displayName}</p>
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
              {provider.bio}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Star className="size-3.5 fill-amber-400 text-amber-400" />
                {provider.avgRating.toFixed(1)}
              </span>
              <span className="flex items-center gap-1">
                <Briefcase className="size-3.5" />
                {provider.totalJobs} jobs
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="size-3.5" />
                {provider.distanceKm.toFixed(1)} km away
              </span>
            </div>
          </div>
          <Badge variant="secondary" className="shrink-0">
            Available
          </Badge>
        </CardContent>
      </Card>
    </Link>
  );
}
