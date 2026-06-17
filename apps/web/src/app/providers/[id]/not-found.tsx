import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 text-center">
      <h2 className="text-lg font-semibold">Provider not found</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        This provider may have been removed or never existed.
      </p>
      <Link
        href="/providers"
        className="mt-4 inline-block rounded-md border border-border px-4 py-2 text-sm hover:bg-muted"
      >
        Browse providers
      </Link>
    </div>
  );
}
