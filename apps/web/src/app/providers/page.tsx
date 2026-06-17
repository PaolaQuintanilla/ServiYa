import { getCategories } from '@/lib/api-client';
import { ProvidersExplorer } from './_components/providers-explorer';

export default async function ProvidersPage({
  searchParams,
}: {
  searchParams: Promise<{ categoryId?: string }>;
}) {
  const { categoryId } = await searchParams;
  const categories = await getCategories();

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
      <h1 className="text-2xl font-semibold">Providers near you</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Search by category and distance. Results update as you adjust the
        filters.
      </p>
      <ProvidersExplorer
        categories={categories}
        initialCategoryId={categoryId}
      />
    </main>
  );
}
