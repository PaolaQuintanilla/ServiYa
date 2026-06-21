'use client';

import { useState } from 'react';
import { Search, Wrench, Users } from 'lucide-react';
import type { RoleSelection } from '@a-la-orden/shared-types';
import { setRole } from '@/lib/api-client';
import { Card, CardContent } from '@/components/ui/card';

type Choice = RoleSelection['role'];

const CHOICES: {
  value: Choice;
  title: string;
  description: string;
  icon: typeof Search;
}[] = [
  {
    value: 'SEEKER',
    title: 'I need help',
    description: 'Find and hire trusted local providers.',
    icon: Search,
  },
  {
    value: 'PROVIDER',
    title: 'I offer services',
    description: 'List your services and get booked.',
    icon: Wrench,
  },
  {
    value: 'BOTH',
    title: 'Both',
    description: 'Hire help and offer your own services.',
    icon: Users,
  },
];

export default function RoleSelectPage() {
  const [submitting, setSubmitting] = useState<Choice | null>(null);
  const [error, setError] = useState<string | null>(null);

  const choose = async (role: Choice) => {
    setSubmitting(role);
    setError(null);
    try {
      await setRole({ role });
      // Full navigation so the next page reads a fresh session (new role).
      // Providers head straight to profile setup; seekers to their account.
      const next = role === 'SEEKER' ? '/account' : '/provider/profile';
      window.location.assign(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
      setSubmitting(null);
    }
  };

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12">
      <h1 className="text-2xl font-semibold">How will you use A la orden?</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        You can change this later in your account.
      </p>

      <div className="mt-6 flex flex-col gap-3">
        {CHOICES.map(({ value, title, description, icon: Icon }) => (
          <button
            key={value}
            type="button"
            disabled={submitting !== null}
            onClick={() => choose(value)}
            className="text-left disabled:opacity-60"
          >
            <Card className="transition-colors hover:border-primary/50 hover:bg-muted/40">
              <CardContent className="flex items-center gap-4 p-5">
                <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </span>
                <div>
                  <p className="font-medium">{title}</p>
                  <p className="text-sm text-muted-foreground">{description}</p>
                </div>
                {submitting === value && (
                  <span className="ml-auto text-sm text-muted-foreground">
                    Saving…
                  </span>
                )}
              </CardContent>
            </Card>
          </button>
        ))}
      </div>

      {error && <p className="mt-4 text-sm text-destructive">{error}</p>}
    </main>
  );
}
