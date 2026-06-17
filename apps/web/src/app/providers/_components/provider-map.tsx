'use client';

import { useEffect, useRef } from 'react';
import type { Map as MapboxMap, Marker } from 'mapbox-gl';
import type { ProviderSummary } from '@a-la-orden/shared-types';
import { useSearchFilters } from '@/stores/search-filters';
import 'mapbox-gl/dist/mapbox-gl.css';

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

interface ProviderMapProps {
  providers: ProviderSummary[];
  center: { lat: number; lng: number };
}

export function ProviderMap({ providers, center }: ProviderMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapboxMap | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const setHoveredProvider = useSearchFilters((s) => s.setHoveredProvider);
  const hoveredProviderId = useSearchFilters((s) => s.hoveredProviderId);

  // Initialise the map once (dynamic import keeps mapbox-gl out of SSR).
  useEffect(() => {
    if (!MAPBOX_TOKEN || !containerRef.current || mapRef.current) return;

    let cancelled = false;
    void (async () => {
      const mapboxgl = (await import('mapbox-gl')).default;
      if (cancelled || !containerRef.current) return;
      mapboxgl.accessToken = MAPBOX_TOKEN;
      mapRef.current = new mapboxgl.Map({
        container: containerRef.current,
        style: 'mapbox://styles/mapbox/streets-v12',
        center: [center.lng, center.lat],
        zoom: 11,
      });
    })();

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // Init only once; center updates are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync markers + viewport whenever results change.
  useEffect(() => {
    const map = mapRef.current;
    if (!MAPBOX_TOKEN || !map) return;

    let cancelled = false;
    void (async () => {
      const mapboxgl = (await import('mapbox-gl')).default;
      if (cancelled) return;

      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];

      const bounds = new mapboxgl.LngLatBounds();
      bounds.extend([center.lng, center.lat]);

      for (const p of providers) {
        const el = document.createElement('div');
        el.className = 'alo-marker';
        el.dataset.providerId = p.id;
        el.addEventListener('mouseenter', () => setHoveredProvider(p.id));
        el.addEventListener('mouseleave', () => setHoveredProvider(undefined));

        const marker = new mapboxgl.Marker(el)
          .setLngLat([p.lng, p.lat])
          .setPopup(new mapboxgl.Popup({ offset: 16 }).setText(p.displayName))
          .addTo(map);
        markersRef.current.push(marker);
        bounds.extend([p.lng, p.lat]);
      }

      if (providers.length > 0) {
        map.fitBounds(bounds, { padding: 64, maxZoom: 13, duration: 400 });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [providers, center.lat, center.lng, setHoveredProvider]);

  // Reflect hovered card on the matching marker.
  useEffect(() => {
    for (const marker of markersRef.current) {
      const el = marker.getElement();
      el.classList.toggle(
        'alo-marker--active',
        el.dataset.providerId === hoveredProviderId,
      );
    }
  }, [hoveredProviderId]);

  if (!MAPBOX_TOKEN) {
    return (
      <div className="flex h-full min-h-64 items-center justify-center rounded-lg border border-dashed border-border bg-muted/40 p-6 text-center text-sm text-muted-foreground">
        Add a Mapbox token (NEXT_PUBLIC_MAPBOX_TOKEN) to see results on a map.
        The list on the right works without it.
      </div>
    );
  }

  return <div ref={containerRef} className="h-full min-h-64 w-full rounded-lg" />;
}
