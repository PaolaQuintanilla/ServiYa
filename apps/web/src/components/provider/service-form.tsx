'use client';

import { useState } from 'react';
import { Controller, type Resolver, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import {
  providerServiceInputSchema,
  type ProviderServiceInput,
} from '@a-la-orden/validation';
import type { ServiceCategoryTree } from '@a-la-orden/shared-types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const PRICE_TYPES = ['FIXED', 'HOURLY', 'QUOTE'] as const;

interface ServiceFormProps {
  categories: ServiceCategoryTree[];
  initial?: Partial<ProviderServiceInput>;
  submitLabel: string;
  onSubmit: (values: ProviderServiceInput) => Promise<void>;
}

export function ServiceForm({
  categories,
  initial,
  submitLabel,
  onSubmit,
}: ServiceFormProps) {
  const t = useTranslations('provider');
  const tc = useTranslations('common');
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProviderServiceInput>({
    resolver: zodResolver(
      providerServiceInputSchema,
    ) as Resolver<ProviderServiceInput>,
    defaultValues: {
      categoryId: initial?.categoryId ?? '',
      title: initial?.title ?? '',
      description: initial?.description ?? '',
      priceType: initial?.priceType ?? 'FIXED',
      priceAmount: initial?.priceAmount ?? null,
      currency: initial?.currency ?? 'USD',
      isActive: initial?.isActive ?? true,
    },
  });

  // Flatten the category tree for the select (children indented).
  const options = categories.flatMap((c) => [
    { id: c.id, name: c.name },
    ...c.children.map((ch) => ({ id: ch.id, name: `  ${ch.name}` })),
  ]);

  const priceType = watch('priceType');

  const submit = async (values: ProviderServiceInput) => {
    setFormError(null);
    try {
      await onSubmit({
        ...values,
        priceAmount: values.priceType === 'QUOTE' ? null : values.priceAmount,
      });
    } catch (e) {
      setFormError(e instanceof Error ? e.message : t('saveError'));
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-4" noValidate>
      <Field label={t('category')} error={errors.categoryId?.message}>
        <Controller
          name="categoryId"
          control={control}
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger>
                <SelectValue placeholder={t('chooseCategory')} />
              </SelectTrigger>
              <SelectContent>
                {options.map((o) => (
                  <SelectItem key={o.id} value={o.id}>
                    {o.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </Field>

      <Field label={t('fieldTitle')} error={errors.title?.message}>
        <Input {...register('title')} />
      </Field>

      <Field label={t('fieldDescription')} error={errors.description?.message}>
        <textarea
          rows={3}
          className="flex min-h-16 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          {...register('description')}
        />
      </Field>

      <div className="flex flex-wrap items-end gap-4">
        <Field label={t('pricing')} error={errors.priceType?.message}>
          <Controller
            name="priceType"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRICE_TYPES.map((p) => (
                    <SelectItem key={p} value={p}>
                      {t(`price${p}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </Field>
        {priceType !== 'QUOTE' && (
          <Field label={t('priceLabel')} error={errors.priceAmount?.message}>
            <Input
              type="number"
              step="any"
              min={0}
              {...register('priceAmount', {
                setValueAs: (v) =>
                  v === '' || v == null ? null : Number(v),
              })}
            />
          </Field>
        )}
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" {...register('isActive')} />
        {t('activeVisible')}
      </label>

      {formError && <p className="text-sm text-destructive">{formError}</p>}
      <Button type="submit" disabled={isSubmitting} className="self-start">
        {isSubmitting ? tc('saving') : submitLabel}
      </Button>
    </form>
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
