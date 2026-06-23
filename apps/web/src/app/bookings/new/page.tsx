'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { type Resolver, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { LocateFixed } from 'lucide-react';
import {
  bookingRequestInputSchema,
  type BookingRequestInput,
} from '@a-la-orden/validation';
import { getProvider, requestBooking } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function NewBookingPage() {
  const router = useRouter();
  const t = useTranslations('newBooking');
  const tp = useTranslations('provider');
  const params = useSearchParams();
  const providerId = params.get('providerId') ?? '';
  const serviceId = params.get('serviceId') ?? '';

  const { data: provider } = useQuery({
    queryKey: queryKeys.providers.detail(providerId),
    queryFn: () => getProvider(providerId),
    enabled: !!providerId,
  });
  const service = provider?.services.find((s) => s.id === serviceId);

  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<BookingRequestInput>({
    resolver: zodResolver(
      bookingRequestInputSchema,
    ) as Resolver<BookingRequestInput>,
    defaultValues: {
      serviceId,
      address: '',
      lat: 40.7128,
      lng: -74.006,
      note: null,
    },
  });

  const useMyLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setValue('lat', pos.coords.latitude, { shouldValidate: true });
      setValue('lng', pos.coords.longitude, { shouldValidate: true });
    });
  };

  const onSubmit = async (values: BookingRequestInput) => {
    setFormError(null);
    try {
      const booking = await requestBooking(values);
      router.push(`/bookings/${booking.id}`);
    } catch (e) {
      setFormError(e instanceof Error ? e.message : t('error'));
    }
  };

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10 sm:py-12">
      <h1 className="text-2xl font-bold">{t('title')}</h1>
      {service && provider && (
        <p className="mt-1 text-sm text-muted-foreground">
          {service.title} — {provider.displayName}
        </p>
      )}

      <Card className="mt-6 shadow-soft">
        <CardHeader>
          <CardTitle className="text-base">{t('details')}</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
            noValidate
          >
            <Field label={t('when')} error={errors.scheduledAt?.message}>
              <Input type="datetime-local" {...register('scheduledAt')} />
            </Field>
            <Field label={t('address')} error={errors.address?.message}>
              <Input {...register('address')} />
            </Field>
            <div className="flex flex-wrap items-end gap-3">
              <Field label={tp('latitude')} error={errors.lat?.message}>
                <Input type="number" step="any" {...register('lat')} />
              </Field>
              <Field label={tp('longitude')} error={errors.lng?.message}>
                <Input type="number" step="any" {...register('lng')} />
              </Field>
              <Button
                type="button"
                variant="outline"
                onClick={useMyLocation}
                className="gap-2"
              >
                <LocateFixed className="size-4" />
                {tp('useMyLocation')}
              </Button>
            </div>
            <Field label={t('noteOptional')} error={errors.note?.message}>
              <textarea
                rows={3}
                className="flex min-h-16 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                {...register('note')}
              />
            </Field>

            {formError && <p className="text-sm text-destructive">{formError}</p>}
            <Button type="submit" disabled={isSubmitting} className="self-start">
              {isSubmitting ? t('requesting') : t('submit')}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col gap-1.5">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
