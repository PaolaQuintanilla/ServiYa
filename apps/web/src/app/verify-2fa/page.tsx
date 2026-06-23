'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { ShieldCheck } from 'lucide-react';
import { twoFactor } from '@/lib/auth-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function VerifyTwoFactorPage() {
  const t = useTranslations('twoFactor');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: err } = await twoFactor.verifyTotp({ code });
    setBusy(false);
    if (err) {
      setError(err.message ?? t('invalidCode'));
      return;
    }
    window.location.assign('/account');
  };

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <Card className="w-full max-w-sm shadow-soft-lg">
        <CardHeader className="items-center text-center">
          <span className="mb-2 grid size-12 place-items-center rounded-2xl bg-grad-violet text-white shadow-soft">
            <ShieldCheck className="size-6" aria-hidden />
          </span>
          <CardTitle className="text-xl">{t('verifyTitle')}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label>{t('code')}</Label>
              <Input
                inputMode="numeric"
                autoFocus
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={busy || !code}>
              {busy ? t('verifying') : t('verify')}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
