import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  PaginatedProviderSummary,
  ProviderDetail,
  ProviderSearchQuery,
} from '@a-la-orden/validation';
import { PrismaService } from '../prisma/prisma.service';
import { ProvidersRepository } from './providers.repository';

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

  async findById(id: string): Promise<ProviderDetail> {
    const provider = await this.prisma.providerProfile.findUnique({
      where: { id },
      include: { services: { where: { isActive: true } } },
    });
    if (!provider) {
      throw new NotFoundException(`Provider ${id} not found`);
    }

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
