'use client';

import { useState } from 'react';
import { LocateFixed } from 'lucide-react';
import type { ServiceCategoryTree } from '@a-la-orden/shared-types';
import { useSearchFilters } from '@/stores/search-filters';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const RADIUS_OPTIONS = [5, 10, 25, 50];

const ALL = 'all';

interface SearchFiltersPanelProps {
  categories: ServiceCategoryTree[];
}

export function SearchFiltersPanel({ categories }: SearchFiltersPanelProps) {
  const categoryId = useSearchFilters((s) => s.categoryId);
  const radiusKm = useSearchFilters((s) => s.radiusKm);
  const setCategory = useSearchFilters((s) => s.setCategory);
  const setRadiusKm = useSearchFilters((s) => s.setRadiusKm);
  const setLocation = useSearchFilters((s) => s.setLocation);
  const [locating, setLocating] = useState(false);

  // Flatten the tree for the select (children indented under their parent).
  const options = categories.flatMap((c) => [
    { id: c.id, name: c.name, depth: 0 },
    ...c.children.map((ch) => ({ id: ch.id, name: ch.name, depth: 1 })),
  ]);

  const useMyLocation = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation(pos.coords.latitude, pos.coords.longitude);
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  return (
    <div className="flex flex-wrap items-end gap-4 rounded-lg border border-border bg-card p-4">
      <div className="flex min-w-48 flex-col gap-1.5">
        <Label htmlFor="category">Category</Label>
        <Select
          value={categoryId ?? ALL}
          onValueChange={(v) => setCategory(v && v !== ALL ? v : undefined)}
        >
          <SelectTrigger id="category" className="w-full">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All categories</SelectItem>
            {options.map((o) => (
              <SelectItem key={o.id} value={o.id}>
                {o.depth > 0 ? `  ${o.name}` : o.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex w-36 flex-col gap-1.5">
        <Label htmlFor="radius">Within</Label>
        <Select
          value={String(radiusKm)}
          onValueChange={(v) => setRadiusKm(Number(v))}
        >
          <SelectTrigger id="radius" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {RADIUS_OPTIONS.map((km) => (
              <SelectItem key={km} value={String(km)}>
                {km} km
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button
        variant="outline"
        onClick={useMyLocation}
        disabled={locating}
        className="gap-2"
      >
        <LocateFixed className="size-4" />
        {locating ? 'Locating…' : 'Use my location'}
      </Button>
    </div>
  );
}
