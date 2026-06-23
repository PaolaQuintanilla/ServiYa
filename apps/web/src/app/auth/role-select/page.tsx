'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Search, Wrench, Users, type LucideIcon } from 'lucide-react';
import type { RoleSelection } from '@a-la-orden/shared-types';
import { setRole } from '@/lib/api-client';
import { Card, CardContent } from '@/components/ui/card';

type Choice = RoleSelection['role'];

const CHOICES: {
  value: Choice;
  titleKey: string;
  descKey: string;
  icon: LucideIcon;
  tone: string;
}[] = [
  { value: 'SEEKER', titleKey: 'seekerTitle', descKey: 'seekerDesc', icon: Search, tone: 'bg-grad-violet' },
  { value: 'PROVIDER', titleKey: 'providerTitle', descKey: 'providerDesc', icon: Wrench, tone: 'bg-grad-aqua' },
  { value: 'BOTH', titleKey: 'bothTitle', descKey: 'bothDesc', icon: Users, tone: 'bg-grad-mint' },
];

export default function RoleSelectPage() {
  const t = useTranslations('roleSelect');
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
      setError(e instanceof Error ? e.message : t('error'));
      setSubmitting(null);
    }
  };

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10 sm:py-12">
      <h1 className="text-2xl font-bold">{t('title')}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{t('subtitle')}</p>

      <div className="mt-6 flex flex-col gap-3">
        {CHOICES.map(({ value, titleKey, descKey, icon: Icon, tone }) => (
          <button
            key={value}
            type="button"
            disabled={submitting !== null}
            onClick={() => choose(value)}
            className="text-left disabled:opacity-60"
          >
            <Card className="group shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/40">
              <CardContent className="flex items-center gap-4 p-5">
                <span className={`grid size-12 shrink-0 place-items-center rounded-2xl text-white shadow-soft ${tone}`}>
                  <Icon className="size-6" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="font-semibold">{t(titleKey)}</p>
                  <p className="text-sm text-muted-foreground">{t(descKey)}</p>
                </div>
                {submitting === value && (
                  <span className="ml-auto text-sm text-muted-foreground">
                    {t('saving')}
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
