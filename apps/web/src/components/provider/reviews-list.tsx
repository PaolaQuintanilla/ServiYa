import { Star } from 'lucide-react';
import type { Review } from '@a-la-orden/shared-types';
import { Card, CardContent } from '@/components/ui/card';

/** Presentational list of a provider's reviews (server component). */
export function ReviewsList({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) {
    return <p className="text-sm text-muted-foreground">No reviews yet.</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {reviews.map((r) => (
        <Card key={r.id}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-4">
              <span className="font-medium">{r.reviewerName}</span>
              <span className="flex items-center gap-1 text-sm">
                <Star className="size-3.5 fill-amber-400 text-amber-400" />
                {r.rating}
              </span>
            </div>
            {r.comment && (
              <p className="mt-1 text-sm text-muted-foreground">{r.comment}</p>
            )}
            <p className="mt-1 text-xs text-muted-foreground">
              {new Date(r.createdAt).toLocaleDateString()}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
