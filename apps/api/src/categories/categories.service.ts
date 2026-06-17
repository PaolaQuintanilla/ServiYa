import { Injectable } from '@nestjs/common';
import type { ServiceCategoryTree } from '@a-la-orden/validation';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  /** Return the full category hierarchy as a tree of roots with children. */
  async findTree(): Promise<ServiceCategoryTree[]> {
    const all = await this.prisma.serviceCategory.findMany({
      orderBy: { name: 'asc' },
    });

    const nodes = new Map<string, ServiceCategoryTree>();
    for (const c of all) {
      nodes.set(c.id, {
        id: c.id,
        slug: c.slug,
        name: c.name,
        parentId: c.parentId,
        children: [],
      });
    }

    const roots: ServiceCategoryTree[] = [];
    for (const node of nodes.values()) {
      const parent = node.parentId ? nodes.get(node.parentId) : undefined;
      if (parent) {
        parent.children.push(node);
      } else {
        roots.push(node);
      }
    }
    return roots;
  }
}
