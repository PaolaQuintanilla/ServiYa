'use client';

import { useState } from 'react';
import QRCode from 'react-qr-code';
import { useTranslations } from 'next-intl';
import { twoFactor, useSession } from '@/lib/auth-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

type Step = 'idle' | 'setup' | 'enabled';

export function TwoFactor() {
  const t = useTranslations('twoFactor');
  const { data } = useSession();
  const alreadyEnabled =
    (data?.user as { twoFactorEnabled?: boolean } | undefined)
      ?.twoFactorEnabled ?? false;

  const [step, setStep] = useState<Step>(alreadyEnabled ? 'enabled' : 'idle');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [totpURI, setTotpURI] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const enable = async () => {
    setBusy(true);
    setError(null);
    const { data: res, error: err } = await twoFactor.enable({ password });
    setBusy(false);
    if (err || !res) {
      setError(err?.message ?? t('startError'));
      return;
    }
    setTotpURI(res.totpURI);
    setBackupCodes(res.backupCodes);
    setStep('setup');
  };

  const verify = async () => {
    setBusy(true);
    setError(null);
    const { error: err } = await twoFactor.verifyTotp({ code });
    setBusy(false);
    if (err) {
      setError(err.message ?? t('invalidCode'));
      return;
    }
    setStep('enabled');
  };

  const disable = async () => {
    setBusy(true);
    setError(null);
    const { error: err } = await twoFactor.disable({ password });
    setBusy(false);
    if (err) {
      setError(err.message ?? t('disableError'));
      return;
    }
    setStep('idle');
    setPassword('');
  };

  return (
    <Card className="mt-4 shadow-soft">
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="text-base">{t('sectionTitle')}</CardTitle>
        {step === 'enabled' && (
          <Badge className="border-transparent bg-success-wash text-success">
            {t('on')}
          </Badge>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-4 text-sm">
        {step === 'idle' && (
          <>
            <p className="text-muted-foreground">{t('idleHint')}</p>
            <div className="flex flex-col gap-1.5">
              <Label>{t('confirmPassword')}</Label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button onClick={enable} disabled={busy || !password} className="self-start">
              {busy ? t('starting') : t('enable')}
            </Button>
          </>
        )}

        {step === 'setup' && (
          <>
            <p className="text-muted-foreground">{t('setupHint')}</p>
            <div className="rounded-md bg-white p-3" style={{ width: 'fit-content' }}>
              <QRCode value={totpURI} size={160} />
            </div>
            <div>
              <p className="font-medium">{t('backupCodes')}</p>
              <p className="text-xs text-muted-foreground">{t('backupHint')}</p>
              <ul className="mt-1 grid grid-cols-2 gap-x-6 font-mono text-xs">
                {backupCodes.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
            <div className="flex w-40 flex-col gap-1.5">
              <Label>{t('sixDigit')}</Label>
              <Input
                inputMode="numeric"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>
            <Button onClick={verify} disabled={busy || !code} className="self-start">
              {busy ? t('verifying') : t('verifyEnable')}
            </Button>
          </>
        )}

        {step === 'enabled' && (
          <>
            <p className="text-muted-foreground">{t('enabledHint')}</p>
            <div className="flex flex-col gap-1.5">
              <Label>{t('confirmDisable')}</Label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button
              variant="outline"
              onClick={disable}
              disabled={busy || !password}
              className="self-start"
            >
              {busy ? t('disabling') : t('disable')}
            </Button>
          </>
        )}

        {error && <p className="text-destructive">{error}</p>}
      </CardContent>
    </Card>
  );
}
