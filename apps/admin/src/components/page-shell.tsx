import { cn } from '@/lib/utils';

/** Standard padded page container with a heading. */
export function PageShell({
  title,
  description,
  children,
  actions,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{title}</h1>
          {description && (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        {actions}
      </div>
      {children}
    </main>
  );
}

/** Renders loading / error / empty states for a table-backed page. */
export function QueryState({
  isPending,
  isError,
  error,
  isEmpty,
  emptyLabel = 'Nothing to show yet.',
  className,
}: {
  isPending: boolean;
  isError: boolean;
  error?: unknown;
  isEmpty: boolean;
  emptyLabel?: string;
  className?: string;
}) {
  let message: string | null = null;
  if (isPending) message = 'Loading…';
  else if (isError)
    message =
      error instanceof Error ? error.message : 'Something went wrong.';
  else if (isEmpty) message = emptyLabel;

  if (message === null) return null;

  return (
    <p
      className={cn(
        'rounded-lg border border-dashed px-4 py-10 text-center text-sm text-muted-foreground',
        isError && 'text-destructive',
        className,
      )}
    >
      {message}
    </p>
  );
}
