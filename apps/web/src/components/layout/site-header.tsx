import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { AuthNav } from './auth-nav';

/** Server-component top nav (Clerk auth UI renders as a client island). */
export function SiteHeader() {
  return (
    <header className="border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <MapPin className="size-5 text-primary" />
          <span>A la orden</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm text-muted-foreground">
          <Link href="/" className="transition-colors hover:text-foreground">
            Discover
          </Link>
          <Link
            href="/providers"
            className="transition-colors hover:text-foreground"
          >
            Browse providers
          </Link>
          <AuthNav />
        </nav>
      </div>
    </header>
  );
}
