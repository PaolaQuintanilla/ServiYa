import { Skeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
      <Skeleton className="h-4 w-32" />
      <div className="mt-4 flex items-start gap-4">
        <Skeleton className="size-16 rounded-full" />
        <div className="flex-1">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="mt-3 h-4 w-72" />
        </div>
      </div>
      <Skeleton className="mt-6 h-24 w-full" />
    </div>
  );
}
