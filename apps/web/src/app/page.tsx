import { createElement } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Wrench,
  Hammer,
  Scissors,
  GraduationCap,
  Home as HomeIcon,
  Droplet,
  type LucideIcon,
} from 'lucide-react';
import type { ServiceCategoryTree } from '@a-la-orden/shared-types';
import { getCategories } from '@/lib/api-client';
import { Card, CardContent } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  cleaning: Sparkles,
  plumbing: Droplet,
  handyman: Hammer,
  beauty: Scissors,
  tutoring: GraduationCap,
  home: HomeIcon,
};

function iconFor(slug: string): LucideIcon {
  return CATEGORY_ICONS[slug] ?? Wrench;
}

export default async function HomePage() {
  const categories = await getCategories();

  return (
    <main className="flex flex-1 flex-col">
      <section className="border-b border-border/60 bg-gradient-to-b from-muted/50 to-background">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 text-center sm:py-24">
          <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            Find trusted local help, in person
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-balance text-lg text-muted-foreground">
            Browse vetted providers near you for cleaning, repairs, beauty,
            tutoring and more — and book them where you are.
          </p>
          <div className="mt-8 flex justify-center">
            <Link
              href="/providers"
              className={buttonVariants({ size: 'lg' })}
            >
              Find providers near you
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-12">
        <h2 className="text-xl font-semibold">Browse by category</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </section>
    </main>
  );
}

function CategoryCard({ category }: { category: ServiceCategoryTree }) {
  const icon = iconFor(category.slug);
  return (
    <Link href={`/providers?categoryId=${category.id}`} className="group">
      <Card className="h-full transition-colors group-hover:border-primary/50 group-hover:bg-muted/40">
        <CardContent className="flex flex-col items-start gap-3 p-5">
          <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            {createElement(icon, { className: 'size-5' })}
          </span>
          <div>
            <p className="font-medium">{category.name}</p>
            {category.children.length > 0 && (
              <p className="mt-0.5 text-xs text-muted-foreground">
                {category.children.map((c) => c.name).join(', ')}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
