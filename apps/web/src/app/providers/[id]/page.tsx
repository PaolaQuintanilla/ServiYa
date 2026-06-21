import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Star, Briefcase, MapPin, ArrowLeft } from 'lucide-react';
import type { ProviderDetail, ProviderService } from '@a-la-orden/shared-types';
import { ApiError, getProvider, getProviderReviews } from '@/lib/api-client';
import { ReviewsList } from '@/components/provider/reviews-list';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { buttonVariants } from '@/components/ui/button';

function initials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function priceLabel(s: ProviderService): string {
  if (s.priceType === 'QUOTE' || s.priceAmount === null) return 'Quote on request';
  const amount = `${s.currency} ${s.priceAmount}`;
  return s.priceType === 'HOURLY' ? `${amount}/hr` : amount;
}

export default async function ProviderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let provider: ProviderDetail;
  try {
    provider = await getProvider(id);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }
  const reviews = await getProviderReviews(id);

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
      <Link
        href="/providers"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to providers
      </Link>

      <div className="mt-4 flex items-start gap-4">
        <Avatar className="size-16">
          <AvatarFallback>{initials(provider.displayName)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold">{provider.displayName}</h1>
            <Badge variant={provider.isAvailable ? 'secondary' : 'outline'}>
              {provider.isAvailable ? 'Available' : 'Unavailable'}
            </Badge>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Star className="size-4 fill-amber-400 text-amber-400" />
              {provider.avgRating.toFixed(1)}
            </span>
            <span className="flex items-center gap-1">
              <Briefcase className="size-4" />
              {provider.totalJobs} jobs completed
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="size-4" />
              Serves up to {provider.serviceRadiusKm} km
            </span>
          </div>
        </div>
      </div>

      {provider.bio && (
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          {provider.bio}
        </p>
      )}

      <Separator className="my-6" />

      <h2 className="text-lg font-semibold">Services</h2>
      <div className="mt-3 flex flex-col gap-3">
        {provider.services.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            This provider hasn’t listed any services yet.
          </p>
        ) : (
          provider.services.map((s) => (
            <Card key={s.id}>
              <CardHeader className="flex-row items-center justify-between gap-4 space-y-0">
                <CardTitle className="text-base">{s.title}</CardTitle>
                <Badge variant="outline">{priceLabel(s)}</Badge>
              </CardHeader>
              <CardContent className="flex items-center justify-between gap-4 pt-0">
                <p className="text-sm text-muted-foreground">{s.description}</p>
                <Link
                  href={`/bookings/new?providerId=${provider.id}&serviceId=${s.id}`}
                  className={buttonVariants({ size: 'sm' })}
                >
                  Request
                </Link>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Separator className="my-6" />

      <h2 className="text-lg font-semibold">Reviews</h2>
      <div className="mt-3">
        <ReviewsList reviews={reviews} />
      </div>
    </main>
  );
}
