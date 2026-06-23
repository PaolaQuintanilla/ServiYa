'use client';

import Link from 'next/link';
import { Star, MapPin, Briefcase } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ProviderSummary } from '@a-la-orden/shared-types';
import { useSearchFilters } from '@/stores/search-filters';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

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
  const t = useTranslations('providers');

  if (isPending) {
    return (
      <div className="flex flex-col gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-destructive/40 bg-danger-wash p-6 text-sm text-destructive">
        {t('loadError')}:{' '}
        {error instanceof Error ? error.message : 'unknown error'}
      </div>
    );
  }

  if (providers.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
        {t('none')}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-medium text-muted-foreground">
        {t('found', { count: total })}
      </p>
      {providers.map((p) => (
        <ProviderCard key={p.id} provider={p} />
      ))}
    </div>
  );
}

function ProviderCard({ provider }: { provider: ProviderSummary }) {
  const t = useTranslations('providers');
  const setHoveredProvider = useSearchFilters((s) => s.setHoveredProvider);
  const hoveredProviderId = useSearchFilters((s) => s.hoveredProviderId);
  const active = hoveredProviderId === provider.id;

  return (
    <Link
      href={`/providers/${provider.id}`}
      onMouseEnter={() => setHoveredProvider(provider.id)}
      onMouseLeave={() => setHoveredProvider(undefined)}
      className="group"
    >
      <Card
        className={cn(
          'shadow-soft transition-all group-hover:-translate-y-0.5',
          active ? 'border-primary/60 ring-2 ring-primary/20' : '',
        )}
      >
        <CardContent className="flex items-start gap-4 p-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-grad-violet font-display text-sm font-bold text-white shadow-soft">
            {initials(provider.displayName)}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <p className="truncate font-semibold">{provider.displayName}</p>
              <Badge className="shrink-0 border-transparent bg-success-wash text-success">
                {t('available')}
              </Badge>
            </div>
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
              {provider.bio}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1 font-medium text-foreground">
                <Star className="size-3.5 fill-amber text-amber" aria-hidden />
                {provider.avgRating.toFixed(1)}
              </span>
              <span className="flex items-center gap-1">
                <Briefcase className="size-3.5" aria-hidden />
                {t('jobs', { count: provider.totalJobs })}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="size-3.5" aria-hidden />
                {t('kmAway', { km: provider.distanceKm.toFixed(1) })}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
