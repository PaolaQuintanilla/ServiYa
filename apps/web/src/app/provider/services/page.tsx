'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import type { ProviderDetail } from '@a-la-orden/shared-types';
import {
  createMyService,
  deleteMyService,
  getCategories,
  getMyProvider,
} from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';
import { ServiceForm } from '@/components/provider/service-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button, buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function MyServicesPage() {
  const qc = useQueryClient();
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

  const refresh = (updated: ProviderDetail) =>
    qc.setQueryData(queryKeys.myProvider, updated);

  if (isPending || isError) {
    return (
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12 text-sm text-muted-foreground">
        {tc('loading')}
      </main>
    );
  }

  if (!provider) {
    return (
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12">
        <p className="text-sm text-muted-foreground">
          {t('createProfileFirst')}
        </p>
        <Link
          href="/provider/profile"
          className={buttonVariants({ className: 'mt-4' })}
        >
          {t('setUpProfile')}
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10 sm:py-12">
      <h1 className="text-2xl font-bold">{t('servicesTitle')}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{t('servicesSubtitle')}</p>

      <div className="mt-6 flex flex-col gap-3">
        {provider.services.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('noServices')}</p>
        ) : (
          provider.services.map((s) => (
            <Card key={s.id} className="shadow-soft">
              <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">{s.title}</p>
                    {!s.isActive && (
                      <Badge variant="outline">{t('hidden')}</Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {s.priceType === 'QUOTE' || s.priceAmount === null
                      ? t('quoteOnRequest')
                      : `${s.currency} ${s.priceAmount}${s.priceType === 'HOURLY' ? '/hr' : ''}`}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Link
                    href={`/provider/services/${s.id}`}
                    className={buttonVariants({
                      variant: 'outline',
                      size: 'sm',
                    })}
                  >
                    {tc('edit')}
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => deleteMyService(s.id).then(refresh)}
                  >
                    {tc('delete')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Card className="mt-8 shadow-soft">
        <CardHeader>
          <CardTitle className="text-base">{t('addServiceTitle')}</CardTitle>
        </CardHeader>
        <CardContent>
          <ServiceForm
            categories={categories ?? []}
            submitLabel={t('addService')}
            onSubmit={async (values) => {
              refresh(await createMyService(values));
            }}
          />
        </CardContent>
      </Card>
    </main>
  );
}
