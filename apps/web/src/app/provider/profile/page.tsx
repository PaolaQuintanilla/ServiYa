'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { type Resolver, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { LocateFixed } from 'lucide-react';
import {
  providerProfileInputSchema,
  type ProviderProfileInput,
} from '@a-la-orden/validation';
import { getMyProvider, saveMyProfile } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function ProviderProfilePage() {
  const router = useRouter();
  const { data: existing, isPending, isError } = useQuery({
    queryKey: queryKeys.myProvider,
    queryFn: getMyProvider,
    retry: false,
  });
  const [formError, setFormError] = useState<string | null>(null);

  // Non-providers (403) shouldn't see this page.
  useEffect(() => {
    if (isError) router.replace('/account');
  }, [isError, router]);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProviderProfileInput>({
    // zod .default()s make the resolver's input type optional; the parsed output
    // is fully required, so align the resolver to the output type.
    resolver: zodResolver(
      providerProfileInputSchema,
    ) as Resolver<ProviderProfileInput>,
    // Default to the seed metro so a quick save lands somewhere sensible.
    defaultValues: {
      displayName: '',
      bio: '',
      serviceRadiusKm: 10,
      isAvailable: true,
      lat: 40.7128,
      lng: -74.006,
    },
  });

  useEffect(() => {
    if (existing) {
      reset({
        displayName: existing.displayName,
        bio: existing.bio,
        serviceRadiusKm: existing.serviceRadiusKm,
        isAvailable: existing.isAvailable,
        lat: existing.lat,
        lng: existing.lng,
      });
    }
  }, [existing, reset]);

  const useMyLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setValue('lat', pos.coords.latitude, { shouldValidate: true });
      setValue('lng', pos.coords.longitude, { shouldValidate: true });
    });
  };

  const onSubmit = async (values: ProviderProfileInput) => {
    setFormError(null);
    try {
      await saveMyProfile(values);
      router.push('/provider/services');
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Could not save.');
    }
  };

  if (isPending || isError) {
    return (
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12 text-sm text-muted-foreground">
        Loading…
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12">
      <h1 className="text-2xl font-semibold">Your provider profile</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        This is what seekers see. Set where you work so you appear in local
        searches.
      </p>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-base">Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
            noValidate
          >
            <Field label="Display name" error={errors.displayName?.message}>
              <Input {...register('displayName')} />
            </Field>

            <Field label="Bio" error={errors.bio?.message}>
              <textarea
                rows={3}
                className="flex min-h-16 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                {...register('bio')}
              />
            </Field>

            <div className="flex gap-4">
              <Field
                label="Service radius (km)"
                error={errors.serviceRadiusKm?.message}
              >
                <Input
                  type="number"
                  min={1}
                  max={100}
                  {...register('serviceRadiusKm')}
                />
              </Field>
              <label className="mt-7 flex items-center gap-2 text-sm">
                <input type="checkbox" {...register('isAvailable')} />
                Available for work
              </label>
            </div>

            <div className="flex items-end gap-3">
              <Field label="Latitude" error={errors.lat?.message}>
                <Input type="number" step="any" {...register('lat')} />
              </Field>
              <Field label="Longitude" error={errors.lng?.message}>
                <Input type="number" step="any" {...register('lng')} />
              </Field>
              <Button
                type="button"
                variant="outline"
                onClick={useMyLocation}
                className="gap-2"
              >
                <LocateFixed className="size-4" />
                Use my location
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              At {watch('lat')}, {watch('lng')}
            </p>

            {formError && <p className="text-sm text-destructive">{formError}</p>}
            <Button type="submit" disabled={isSubmitting} className="self-start">
              {isSubmitting ? 'Saving…' : 'Save & continue'}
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
