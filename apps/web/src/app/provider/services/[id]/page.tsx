'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { getCategories, getMyProvider, updateMyService } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';
import { ServiceForm } from '@/components/provider/service-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function EditServicePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const t = useTranslations('provider');
  const tc = useTranslations('common');
  const { data: provider, isPending, isError } = useQuery({
    queryKey: queryKeys.myProvider,
    queryFn: getMyProvider,
    retry: false,
  });
  const { data: categories } = useQuery({
    queryKey: queryKeys.categories,
    queryFn: getCategories,
  });

  // Non-providers (403) shouldn't see this page.
  useEffect(() => {
    if (isError) router.replace('/account');
  }, [isError, router]);

  if (isPending || isError) {
    return (
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12 text-sm text-muted-foreground">
        {tc('loading')}
      </main>
    );
  }

  const service = provider?.services.find((s) => s.id === params.id);
  if (!service) {
    return (
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12">
        <p className="text-sm text-muted-foreground">{t('serviceNotFound')}</p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10 sm:py-12">
      <h1 className="text-2xl font-bold">{t('editService')}</h1>
      <Card className="mt-6 shadow-soft">
        <CardHeader>
          <CardTitle className="text-base">{service.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <ServiceForm
            categories={categories ?? []}
            initial={service}
            submitLabel={t('saveChanges')}
            onSubmit={async (values) => {
              await updateMyService(service.id, values);
              router.push('/provider/services');
            }}
          />
        </CardContent>
      </Card>
    </main>
  );
}
