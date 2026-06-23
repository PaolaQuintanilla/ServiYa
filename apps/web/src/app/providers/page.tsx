import { getTranslations } from 'next-intl/server';
import { getCategories } from '@/lib/api-client';
import { ProvidersExplorer } from './_components/providers-explorer';

export default async function ProvidersPage({
  searchParams,
}: {
  searchParams: Promise<{ categoryId?: string }>;
}) {
  const { categoryId } = await searchParams;
  const categories = await getCategories();
  const t = await getTranslations('providers');

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
      <h1 className="text-2xl font-bold">{t('title')}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{t('subtitle')}</p>
      <ProvidersExplorer
        categories={categories}
        initialCategoryId={categoryId}
      />
    </main>
  );
}
