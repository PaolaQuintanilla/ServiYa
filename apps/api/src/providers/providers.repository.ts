import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type {
  ProviderSearchQuery,
  ProviderSummary,
} from '@a-la-orden/validation';
import { PrismaService } from '../prisma/prisma.service';

interface RawProviderRow {
  id: string;
  displayName: string;
  bio: string;
  avgRating: Prisma.Decimal;
  totalJobs: number;
  serviceRadiusKm: number;
  isAvailable: boolean;
  lat: number;
  lng: number;
  distanceKm: number;
}

/**
 * Provider geo search. Prisma cannot express geography predicates through the
 * typed client, so the radius filter runs as parameterised raw SQL using
 * PostGIS ST_DWithin (metres) against the baseLocation column.
 */
@Injectable()
export class ProvidersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async search(
    query: ProviderSearchQuery,
  ): Promise<{ items: ProviderSummary[]; total: number }> {
    const { lat, lng, radiusKm, categoryId, page, pageSize } = query;
    const offset = (page - 1) * pageSize;
    const radiusMeters = radiusKm * 1000;
    const origin = Prisma.sql`ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography`;
    const categoryFilter = categoryId
      ? Prisma.sql`AND EXISTS (
          SELECT 1 FROM "ProviderService" ps
          WHERE ps."providerId" = pp.id
            AND ps."categoryId" = ${categoryId}::uuid
            AND ps."isActive" = true
        )`
      : Prisma.empty;

    const rows = await this.prisma.$queryRaw<RawProviderRow[]>`
      SELECT
        pp.id,
        pp."displayName" AS "displayName",
        pp.bio,
        pp."avgRating" AS "avgRating",
        pp."totalJobs" AS "totalJobs",
        pp."serviceRadiusKm" AS "serviceRadiusKm",
        pp."isAvailable" AS "isAvailable",
        pp.lat,
        pp.lng,
        ST_Distance(pp."baseLocation", ${origin}) / 1000.0 AS "distanceKm"
      FROM "ProviderProfile" pp
      WHERE pp."isAvailable" = true
        AND pp."baseLocation" IS NOT NULL
        AND ST_DWithin(pp."baseLocation", ${origin}, ${radiusMeters})
        ${categoryFilter}
      ORDER BY "distanceKm" ASC
      LIMIT ${pageSize} OFFSET ${offset}
    `;

    const countResult = await this.prisma.$queryRaw<{ count: bigint }[]>`
      SELECT COUNT(*)::bigint AS count
      FROM "ProviderProfile" pp
      WHERE pp."isAvailable" = true
        AND pp."baseLocation" IS NOT NULL
        AND ST_DWithin(pp."baseLocation", ${origin}, ${radiusMeters})
        ${categoryFilter}
    `;

    const items: ProviderSummary[] = rows.map((r) => ({
      id: r.id,
      displayName: r.displayName,
      bio: r.bio,
      avgRating: Number(r.avgRating),
      totalJobs: Number(r.totalJobs),
      serviceRadiusKm: Number(r.serviceRadiusKm),
      isAvailable: r.isAvailable,
      lat: Number(r.lat),
      lng: Number(r.lng),
      distanceKm: Number(r.distanceKm),
    }));

    return { items, total: Number(countResult[0]?.count ?? 0) };
  }

  /**
   * Populate the PostGIS geography column from lat/lng (Prisma can't write it).
   * Takes the active client so it can run inside the caller's transaction and
   * see its uncommitted upsert.
   */
  async setLocation(
    client: Prisma.TransactionClient,
    profileId: string,
    lat: number,
    lng: number,
  ): Promise<void> {
    await client.$executeRaw`
      UPDATE "ProviderProfile"
      SET "baseLocation" = ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography
      WHERE "id" = ${profileId}::uuid
    `;
  }
}
