'use client';

import { useState } from 'react';
import { Controller, type Resolver, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { Star } from 'lucide-react';
import { reviewInputSchema, type ReviewInput } from '@a-la-orden/validation';
import { createReview } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface ReviewFormProps {
  bookingId: string;
  revieweeName: string;
}

export function ReviewForm({ bookingId, revieweeName }: ReviewFormProps) {
  const t = useTranslations('reviews');
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ReviewInput>({
    resolver: zodResolver(reviewInputSchema) as Resolver<ReviewInput>,
    defaultValues: { rating: 5, comment: '' },
  });

  if (submitted) {
    return (
      <p className="text-sm text-muted-foreground">
        {t('thanks', { name: revieweeName })}
      </p>
    );
  }

  const onSubmit = async (values: ReviewInput) => {
    setFormError(null);
    try {
      await createReview(bookingId, values);
      setSubmitted(true);
    } catch (e) {
      setFormError(e instanceof Error ? e.message : t('submitError'));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <h3 className="font-semibold">{t('reviewHeading', { name: revieweeName })}</h3>
      <div className="flex flex-col gap-1.5">
        <Label>{t('rating')}</Label>
        <Controller
          name="rating"
          control={control}
          render={({ field }) => (
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-label={`${n}`}
                  onClick={() => field.onChange(n)}
                  className="rounded-md p-0.5 transition-transform hover:scale-110"
                >
                  <Star
                    className={cn(
                      'size-7',
                      n <= field.value
                        ? 'fill-amber text-amber'
                        : 'text-muted-foreground/30',
                    )}
                  />
                </button>
              ))}
            </div>
          )}
        />
        {errors.rating && (
          <p className="text-xs text-destructive">{errors.rating.message}</p>
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>{t('comment')}</Label>
        <textarea
          rows={3}
          className="flex min-h-16 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          {...register('comment')}
        />
        {errors.comment && (
          <p className="text-xs text-destructive">{errors.comment.message}</p>
        )}
      </div>
      {formError && <p className="text-sm text-destructive">{formError}</p>}
      <Button type="submit" disabled={isSubmitting} className="self-start">
        {isSubmitting ? t('submitting') : t('submit')}
      </Button>
    </form>
  );
}
