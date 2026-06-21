import { Badge } from '@/components/ui/badge';
import type { BookingStatus } from '@a-la-orden/shared-types';

const VARIANT: Record<
  BookingStatus,
  'default' | 'secondary' | 'outline' | 'destructive'
> = {
  REQUESTED: 'outline',
  ACCEPTED: 'secondary',
  IN_PROGRESS: 'default',
  COMPLETED: 'secondary',
  REJECTED: 'destructive',
  CANCELLED: 'outline',
  DISPUTED: 'destructive',
};

const LABEL: Record<BookingStatus, string> = {
  REQUESTED: 'Requested',
  ACCEPTED: 'Accepted',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
  REJECTED: 'Rejected',
  CANCELLED: 'Cancelled',
  DISPUTED: 'Disputed',
};

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return <Badge variant={VARIANT[status]}>{LABEL[status]}</Badge>;
}
