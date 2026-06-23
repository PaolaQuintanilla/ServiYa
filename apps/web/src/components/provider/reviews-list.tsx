import { Star } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { Review } from '@a-la-orden/shared-types';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

/** Presentational list of a provider's reviews. */
export function ReviewsList({ reviews }: { reviews: Review[] }) {
  const t = useTranslations('reviews');

  if (reviews.length === 0) {
    return <p className="text-sm text-muted-foreground">{t('none')}</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {reviews.map((r) => (
        <Card key={r.id} className="shadow-soft">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-4">
              <span className="font-semibold">{r.reviewerName}</span>
              <span className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={cn(
                      'size-3.5',
                      n <= r.rating
                        ? 'fill-amber text-amber'
                        : 'text-muted-foreground/30',
                    )}
                    aria-hidden
                  />
                ))}
              </span>
            </div>
            {r.comment && (
              <p className="mt-1.5 text-sm text-muted-foreground">{r.comment}</p>
            )}
            <p className="mt-1.5 text-xs text-muted-foreground">
              {new Date(r.createdAt).toLocaleDateString()}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
