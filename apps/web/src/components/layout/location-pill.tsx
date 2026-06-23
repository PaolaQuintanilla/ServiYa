'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { MapPin } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

// Bolivian cities the marketplace covers. Location is intentionally dynamic —
// this is local UI state for now; wire it to geolocation / a shared store later.
export const CITIES = [
  'La Paz',
  'El Alto',
  'Cochabamba',
  'Santa Cruz',
  'Sucre',
  'Oruro',
  'Potosí',
  'Tarija',
] as const;

export type City = (typeof CITIES)[number];

export function LocationPill({ defaultCity = 'La Paz' }: { defaultCity?: City }) {
  const [city, setCity] = useState<City>(defaultCity);
  const t = useTranslations('nav');

  return (
    <Select value={city} onValueChange={(v) => setCity(v as City)}>
      <SelectTrigger
        aria-label={t('changeCity')}
        className="h-9 rounded-full border-border bg-card pl-3 font-semibold shadow-soft"
      >
        <MapPin className="size-4 text-mint" />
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
  );
}
