import Link from 'next/link';
import { LocationPill } from './location-pill';
import { AuthNav } from './auth-nav';

/** Server-component top nav (auth + location render as client islands). */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-xl bg-grad-violet text-base text-white shadow-soft">
            ◈
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight">
            Casero
          </span>
        </Link>

        <nav className="ml-2 hidden items-center gap-1 text-sm md:flex">
          <Link
            href="/"
            className="rounded-full px-3.5 py-2 font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            Buscar pros
          </Link>
          <Link
            href="/providers"
            className="rounded-full px-3.5 py-2 font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            Explorar caseros
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <div className="hidden sm:block">
            <LocationPill />
          </div>
          <AuthNav />
        </div>
      </div>
    </header>
  );
}
