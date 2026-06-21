'use client';

import { useState } from 'react';
import QRCode from 'react-qr-code';
import { twoFactor, useSession } from '@/lib/auth-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

type Step = 'idle' | 'setup' | 'enabled';

export function TwoFactor() {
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
      setError(err?.message ?? 'Could not start 2FA setup.');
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
      setError(err.message ?? 'Invalid code.');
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
      setError(err.message ?? 'Could not disable 2FA.');
      return;
    }
    setStep('idle');
    setPassword('');
  };

  return (
    <Card className="mt-4">
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="text-base">Two-factor authentication</CardTitle>
        {step === 'enabled' && <Badge variant="secondary">On</Badge>}
      </CardHeader>
      <CardContent className="flex flex-col gap-4 text-sm">
        {step === 'idle' && (
          <>
            <p className="text-muted-foreground">
              Add an authenticator app for extra security.
            </p>
            <div className="flex flex-col gap-1.5">
              <Label>Confirm password</Label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button onClick={enable} disabled={busy || !password} className="self-start">
              {busy ? 'Starting…' : 'Enable 2FA'}
            </Button>
          </>
        )}

        {step === 'setup' && (
          <>
            <p className="text-muted-foreground">
              Scan this with your authenticator app, then enter the 6-digit code.
            </p>
            <div className="rounded-md bg-white p-3" style={{ width: 'fit-content' }}>
              <QRCode value={totpURI} size={160} />
            </div>
            <div>
              <p className="font-medium">Backup codes</p>
              <p className="text-xs text-muted-foreground">
                Save these somewhere safe.
              </p>
              <ul className="mt-1 grid grid-cols-2 gap-x-6 font-mono text-xs">
                {backupCodes.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
            <div className="flex w-40 flex-col gap-1.5">
              <Label>6-digit code</Label>
              <Input
                inputMode="numeric"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>
            <Button onClick={verify} disabled={busy || !code} className="self-start">
              {busy ? 'Verifying…' : 'Verify & enable'}
            </Button>
          </>
        )}

        {step === 'enabled' && (
          <>
            <p className="text-muted-foreground">
              Two-factor authentication is on.
            </p>
            <div className="flex flex-col gap-1.5">
              <Label>Confirm password to disable</Label>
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
              {busy ? 'Disabling…' : 'Disable 2FA'}
            </Button>
          </>
        )}

        {error && <p className="text-destructive">{error}</p>}
      </CardContent>
    </Card>
  );
}
