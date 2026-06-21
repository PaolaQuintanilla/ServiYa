import type { BookingStatus } from '@a-la-orden/shared-types';
import { Badge } from '@/components/ui/badge';

type Variant = 'default' | 'secondary' | 'destructive' | 'outline';

const VARIANT: Record<BookingStatus, Variant> = {
  REQUESTED: 'secondary',
  ACCEPTED: 'default',
  IN_PROGRESS: 'default',
  COMPLETED: 'outline',
  REJECTED: 'destructive',
  CANCELLED: 'destructive',
  DISPUTED: 'destructive',
};

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return <Badge variant={VARIANT[status]}>{status.replace('_', ' ')}</Badge>;
}
