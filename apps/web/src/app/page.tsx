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
  BadgeCheck,
  type LucideIcon,
} from 'lucide-react';
import type { ServiceCategoryTree } from '@a-la-orden/shared-types';
import { getCategories } from '@/lib/api-client';
import { HeroSearch } from '@/components/home/hero-search';

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  cleaning: Sparkles,
  plumbing: Droplet,
  handyman: Hammer,
  beauty: Scissors,
  tutoring: GraduationCap,
  home: HomeIcon,
};

// Brand gradient per category — cleaning=mint, plumbing=aqua, the rest alternate.
const CATEGORY_GRADIENTS = [
  'bg-grad-violet',
  'bg-grad-mint',
  'bg-grad-aqua',
  'bg-grad-amber',
];

function iconFor(slug: string): LucideIcon {
  return CATEGORY_ICONS[slug] ?? Wrench;
}

function gradientFor(slug: string, index: number): string {
  if (slug === 'cleaning') return 'bg-grad-mint';
  if (slug === 'plumbing') return 'bg-grad-aqua';
  return CATEGORY_GRADIENTS[index % CATEGORY_GRADIENTS.length];
}

const TRUST_STATS = [
  { value: '4.9★', label: 'Calificación promedio' },
  { value: '~25 min', label: 'Tiempo de respuesta' },
  { value: '100%', label: 'Identidad verificada' },
  { value: 'Bs. 0', label: 'Comisión por reservar' },
];

const POPULAR = [
  'Limpieza post-mudanza',
  'Reparar fuga de baño',
  'Limpieza de oficinas',
  'Cambiar grifería',
];

export default async function HomePage() {
  const categories = await getCategories();

  return (
    <main className="flex flex-1 flex-col">
      {/* Hero */}
      <section className="mx-auto w-full max-w-6xl px-4 pt-14 pb-8 sm:pt-20">
        <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3.5 py-1.5 text-sm font-bold text-secondary-foreground">
          <BadgeCheck className="size-4" />
          +480 caseros verificados cerca de ti
        </span>

        <h1 className="mt-5 max-w-[14ch] text-balance text-4xl font-extrabold leading-[1.03] sm:text-6xl">
          Tu casero de confianza para{' '}
          <span className="text-gradient">limpieza y plomería.</span>
        </h1>

        <p className="mt-4 max-w-[46ch] text-lg text-muted-foreground">
          Encuentra profesionales verificados, mira sus reseñas reales y reserva
          en minutos. Sin sorpresas en el precio.
        </p>

        <div className="mt-8">
          <HeroSearch categories={categories} />
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <span className="text-sm font-semibold text-muted-foreground">
            Populares:
          </span>
          {POPULAR.map((term) => (
            <Link
              key={term}
              href="/providers"
              className="rounded-full border border-border bg-card px-3 py-1.5 text-sm font-semibold transition-colors hover:border-primary hover:text-primary"
            >
              {term}
            </Link>
          ))}
        </div>

        <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-5">
          {TRUST_STATS.map((stat) => (
            <div key={stat.label} className="flex flex-col">
              <dt className="font-display text-2xl font-bold">{stat.value}</dt>
              <dd className="text-sm font-semibold text-muted-foreground">
                {stat.label}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Categories */}
      <section className="mx-auto w-full max-w-6xl px-4 py-12">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">Explora por categoría</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Profesionales dedicados a cada especialidad.
            </p>
          </div>
          <Link
            href="/providers"
            className="whitespace-nowrap text-sm font-bold text-primary hover:underline"
          >
            Ver todos →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category, i) => (
            <CategoryCard key={category.id} category={category} index={i} />
          ))}
        </div>
      </section>
    </main>
  );
}

function CategoryCard({
  category,
  index,
}: {
  category: ServiceCategoryTree;
  index: number;
}) {
  const icon = iconFor(category.slug);
  const gradient = gradientFor(category.slug, index);

  return (
    <Link
      href={`/providers?categoryId=${category.id}`}
      className={`group relative isolate flex min-h-44 flex-col justify-between overflow-hidden rounded-3xl p-6 text-white transition-transform duration-200 hover:-translate-y-1 ${gradient}`}
    >
      <span className="pointer-events-none absolute -right-6 -top-6 size-32 rounded-full bg-white/15 blur-md" />
      <span className="flex size-11 items-center justify-center rounded-2xl bg-white/20">
        {createElement(icon, { className: 'size-6' })}
      </span>
      <div>
        <h3 className="font-display text-xl font-bold">{category.name}</h3>
        {category.children.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {category.children.slice(0, 4).map((child) => (
              <span
                key={child.id}
                className="rounded-full bg-white/20 px-2.5 py-1 text-xs font-semibold"
              >
                {child.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
