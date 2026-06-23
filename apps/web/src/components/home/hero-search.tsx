'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Search } from 'lucide-react';
import type { ServiceCategoryTree } from '@a-la-orden/shared-types';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CITIES } from '@/components/layout/location-pill';

/**
 * Landing search bar. Picks a real category + city and routes to the providers
 * explorer; the API does the actual filtering. City is local UI state for now.
 */
export function HeroSearch({ categories }: { categories: ServiceCategoryTree[] }) {
  const router = useRouter();
  const t = useTranslations('home');
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
  const [city, setCity] = useState<string>('La Paz');

  function submit() {
    const params = new URLSearchParams();
    if (categoryId) params.set('categoryId', categoryId);
    router.push(`/providers?${params.toString()}`);
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="flex max-w-2xl flex-col gap-2 rounded-2xl border border-border bg-card p-2 shadow-soft sm:flex-row sm:items-stretch"
    >
      <Field label={t('searchService')}>
        <Select value={categoryId} onValueChange={(v) => setCategoryId(v ?? '')}>
          <SelectTrigger className="h-auto w-full border-0 p-0 font-semibold shadow-none focus-visible:ring-0">
            <SelectValue placeholder={t('searchServicePlaceholder')} />
          </SelectTrigger>
          <SelectContent>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      <div className="hidden w-px self-stretch bg-border sm:block" />

      <Field label={t('searchWhere')}>
        <Select value={city} onValueChange={(v) => setCity(v ?? 'La Paz')}>
          <SelectTrigger className="h-auto w-full border-0 p-0 font-semibold shadow-none focus-visible:ring-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CITIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      <button
        type="submit"
        className="flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground transition-colors hover:bg-primary/90"
      >
        <Search className="size-4" />
        {t('searchButton')}
      </button>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-1 flex-col px-4 py-2">
      <span className="text-[0.7rem] font-bold uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}
