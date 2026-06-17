import { z } from 'zod';

/**
 * Geo primitives. Uses `z.coerce` so the same schema validates query-string
 * params on the API and already-typed numbers on the client.
 */

export const latitudeSchema = z.coerce.number().min(-90).max(90);

export const longitudeSchema = z.coerce.number().min(-180).max(180);

export const radiusKmSchema = z.coerce.number().positive().max(100).default(10);

export const geoPointSchema = z.object({
  lat: latitudeSchema,
  lng: longitudeSchema,
});

export type GeoPoint = z.infer<typeof geoPointSchema>;
