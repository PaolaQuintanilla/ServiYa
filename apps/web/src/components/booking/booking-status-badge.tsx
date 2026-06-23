'use client';

import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { BookingStatus } from '@a-la-orden/shared-types';

// Brand-tinted status colors (washes from the shared theme).
const TONE: Record<BookingStatus, string> = {
  REQUESTED: 'bg-secondary text-secondary-foreground',
  ACCEPTED: 'bg-aqua-wash text-aqua',
  IN_PROGRESS: 'bg-amber-wash text-amber',
  COMPLETED: 'bg-success-wash text-success',
  REJECTED: 'bg-danger-wash text-destructive',
  CANCELLED: 'bg-muted text-muted-foreground',
  DISPUTED: 'bg-danger-wash text-destructive',
};

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const t = useTranslations('status');
  return (
    <Badge className={cn('border-transparent', TONE[status])}>{t(status)}</Badge>
  );
}
