'use client';

import { useState } from 'react';
import { Controller, type Resolver, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { reviewInputSchema, type ReviewInput } from '@a-la-orden/validation';
import { createReview } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface ReviewFormProps {
  bookingId: string;
  revieweeName: string;
}

export function ReviewForm({ bookingId, revieweeName }: ReviewFormProps) {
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
        Thanks for reviewing {revieweeName}.
      </p>
    );
  }

  const onSubmit = async (values: ReviewInput) => {
    setFormError(null);
    try {
      await createReview(bookingId, values);
      setSubmitted(true);
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Could not submit review.');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <h3 className="font-medium">Review {revieweeName}</h3>
      <div className="flex w-28 flex-col gap-1.5">
        <Label>Rating</Label>
        <Controller
          name="rating"
          control={control}
          render={({ field }) => (
            <Select
              value={String(field.value)}
              onValueChange={(v) => field.onChange(Number(v))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[5, 4, 3, 2, 1].map((n) => (
                  <SelectItem key={n} value={String(n)}>
                    {n} ★
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.rating && (
          <p className="text-xs text-destructive">{errors.rating.message}</p>
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>Comment</Label>
        <textarea
          rows={3}
          className="flex min-h-16 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          {...register('comment')}
        />
        {errors.comment && (
          <p className="text-xs text-destructive">{errors.comment.message}</p>
        )}
      </div>
      {formError && <p className="text-sm text-destructive">{formError}</p>}
      <Button type="submit" disabled={isSubmitting} className="self-start">
        {isSubmitting ? 'Submitting…' : 'Submit review'}
      </Button>
    </form>
  );
}
