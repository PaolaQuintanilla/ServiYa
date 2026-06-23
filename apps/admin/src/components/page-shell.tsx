import { Loader2, Inbox, TriangleAlert, type LucideIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

/** Standard padded page container with a heading (+ optional icon). */
export function PageShell({
  title,
  description,
  children,
  actions,
  icon: Icon,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  icon?: LucideIcon;
}) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-start gap-3">
          {Icon && (
            <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-secondary-foreground">
              <Icon className="size-5" aria-hidden />
            </span>
          )}
          <div>
            <h1 className="text-2xl font-bold">{title}</h1>
            {description && (
              <p className="mt-1 text-sm text-muted-foreground">{description}</p>
            )}
          </div>
        </div>
        {actions}
      </div>
      {children}
    </main>
  );
}

/** Responsive wrapper for tables — horizontal scroll on small screens. */
export function TableShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-2xl border bg-card shadow-soft">
      {children}
    </div>
  );
}

/** Renders loading / error / empty states for a table-backed page. */
export function QueryState({
  isPending,
  isError,
  error,
  isEmpty,
  emptyLabel,
  className,
}: {
  isPending: boolean;
  isError: boolean;
  error?: unknown;
  isEmpty: boolean;
  emptyLabel?: string;
  className?: string;
}) {
  const t = useTranslations('admin');
  let message: string | null = null;
  let Icon: LucideIcon | null = null;
  if (isPending) {
    message = t('loading');
    Icon = Loader2;
  } else if (isError) {
    message = error instanceof Error ? error.message : t('error');
    Icon = TriangleAlert;
  } else if (isEmpty) {
    message = emptyLabel ?? t('empty');
    Icon = Inbox;
  }

  if (message === null || Icon === null) return null;

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed px-4 py-14 text-center text-sm text-muted-foreground',
        isError && 'border-destructive/40 text-destructive',
        className,
      )}
    >
      <Icon className={cn('size-7 opacity-70', isPending && 'animate-spin')} aria-hidden />
      {message}
    </div>
  );
}
