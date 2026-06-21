import { Injectable, NotFoundException } from '@nestjs/common';
import type { ProviderProfile, ProviderService } from '@prisma/client';
import type {
  PaginatedProviderSummary,
  ProviderDetail,
  ProviderProfileInput,
  ProviderSearchQuery,
  ProviderServiceInput,
  ProviderServiceUpdate,
} from '@a-la-orden/validation';
import { PrismaService } from '../prisma/prisma.service';
import { ProvidersRepository } from './providers.repository';

type ProfileWithServices = ProviderProfile & { services: ProviderService[] };

@Injectable()
export class ProvidersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly repo: ProvidersRepository,
  ) {}

  async search(query: ProviderSearchQuery): Promise<PaginatedProviderSummary> {
    const { items, total } = await this.repo.search(query);
    return { items, total, page: query.page, pageSize: query.pageSize };
  }

  /** Public provider detail — only active services. */
  async findById(id: string): Promise<ProviderDetail> {
    const provider = await this.prisma.providerProfile.findUnique({
      where: { id },
      include: { services: { where: { isActive: true } } },
    });
    if (!provider) {
      throw new NotFoundException(`Provider ${id} not found`);
    }
    return this.toDetail(provider);
  }

  // --- "My provider" (authenticated owner) ---

  /** The caller's own profile + all their services, or null if not set up. */
  async getMine(userId: string): Promise<ProviderDetail | null> {
    const provider = await this.prisma.providerProfile.findUnique({
      where: { userId },
      include: { services: true },
    });
    return provider ? this.toDetail(provider) : null;
  }

  /** Create or update the caller's profile (+ PostGIS location) in one tx. */
  async upsertProfile(
    userId: string,
    input: ProviderProfileInput,
  ): Promise<ProviderDetail> {
    const data = {
      displayName: input.displayName,
      bio: input.bio,
      serviceRadiusKm: input.serviceRadiusKm,
      isAvailable: input.isAvailable,
      lat: input.lat,
      lng: input.lng,
    };
    const provider = await this.prisma.$transaction(async (tx) => {
      const p = await tx.providerProfile.upsert({
        where: { userId },
        update: data,
        create: { userId, ...data },
      });
      await this.repo.setLocation(tx, p.id, input.lat, input.lng);
      return tx.providerProfile.findUniqueOrThrow({
        where: { id: p.id },
        include: { services: true },
      });
    });
    return this.toDetail(provider);
  }

  async addService(
    userId: string,
    input: ProviderServiceInput,
  ): Promise<ProviderDetail> {
    const profile = await this.requireProfile(userId);
    await this.prisma.providerService.create({
      data: {
        providerId: profile.id,
        categoryId: input.categoryId,
        title: input.title,
        description: input.description,
        priceType: input.priceType,
        priceAmount: input.priceAmount,
        currency: input.currency,
        isActive: input.isActive,
      },
    });
    return (await this.getMine(userId))!;
  }

  async updateService(
    userId: string,
    serviceId: string,
    patch: ProviderServiceUpdate,
  ): Promise<ProviderDetail> {
    await this.requireOwnedService(userId, serviceId);
    await this.prisma.providerService.update({
      where: { id: serviceId },
      data: patch,
    });
    return (await this.getMine(userId))!;
  }

  async deleteService(
    userId: string,
    serviceId: string,
  ): Promise<ProviderDetail> {
    await this.requireOwnedService(userId, serviceId);
    await this.prisma.providerService.delete({ where: { id: serviceId } });
    return (await this.getMine(userId))!;
  }

  // --- helpers ---

  private async requireProfile(userId: string): Promise<ProviderProfile> {
    const profile = await this.prisma.providerProfile.findUnique({
      where: { userId },
    });
    if (!profile) {
      throw new NotFoundException('Create your provider profile first');
    }
    return profile;
  }

  /** Ensure the service exists and belongs to the caller (else 404). */
  private async requireOwnedService(
    userId: string,
    serviceId: string,
  ): Promise<void> {
    const profile = await this.requireProfile(userId);
    const service = await this.prisma.providerService.findFirst({
      where: { id: serviceId, providerId: profile.id },
      select: { id: true },
    });
    if (!service) {
      throw new NotFoundException(`Service ${serviceId} not found`);
    }
  }

  private toDetail(provider: ProfileWithServices): ProviderDetail {
    return {
      id: provider.id,
      displayName: provider.displayName,
      bio: provider.bio,
      avgRating: Number(provider.avgRating),
      totalJobs: provider.totalJobs,
      serviceRadiusKm: provider.serviceRadiusKm,
      isAvailable: provider.isAvailable,
      lat: provider.lat,
      lng: provider.lng,
      services: provider.services.map((s) => ({
        id: s.id,
        categoryId: s.categoryId,
        title: s.title,
        description: s.description,
        priceType: s.priceType,
        priceAmount: s.priceAmount === null ? null : Number(s.priceAmount),
        currency: s.currency,
        isActive: s.isActive,
      })),
    };
  }
}
