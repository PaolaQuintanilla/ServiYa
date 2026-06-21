'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { BookingStatus } from '@a-la-orden/shared-types';
import { listMessages, sendMessage } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const DEAD: BookingStatus[] = ['REJECTED', 'CANCELLED'];

export function MessageThread({
  bookingId,
  status,
  currentUserId,
}: {
  bookingId: string;
  status: BookingStatus;
  currentUserId: string;
}) {
  const qc = useQueryClient();
  const [draft, setDraft] = useState('');

  const { data: messages = [], isPending } = useQuery({
    queryKey: queryKeys.messages.thread(bookingId),
    queryFn: () => listMessages(bookingId),
    refetchInterval: 5000,
  });

  const send = useMutation({
    mutationFn: (body: string) => sendMessage(bookingId, body),
    onSuccess: () => {
      setDraft('');
      void qc.invalidateQueries({
        queryKey: queryKeys.messages.thread(bookingId),
      });
    },
  });

  const isDead = DEAD.includes(status);
  const preConfirm = status === 'REQUESTED';

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const body = draft.trim();
    if (body) send.mutate(body);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Messages</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {preConfirm && (
          <p className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
            Contact details (phone, email, social) are hidden until the booking
            is accepted. Keep the conversation on the platform.
          </p>
        )}

        <div className="flex max-h-80 flex-col gap-2 overflow-y-auto">
          {isPending ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : messages.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No messages yet. Say hello.
            </p>
          ) : (
            messages.map((m) => {
              const mine = m.senderId === currentUserId;
              return (
                <div
                  key={m.id}
                  className={cn('flex flex-col', mine ? 'items-end' : 'items-start')}
                >
                  <div
                    className={cn(
                      'max-w-[80%] rounded-lg px-3 py-2 text-sm',
                      mine
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-foreground',
                    )}
                  >
                    {!mine && (
                      <span className="mb-0.5 block text-xs font-medium opacity-70">
                        {m.senderName}
                      </span>
                    )}
                    <span className="whitespace-pre-wrap break-words">
                      {m.body}
                    </span>
                  </div>
                  <span className="mt-0.5 text-[10px] text-muted-foreground">
                    {new Date(m.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                    {m.redacted && ' · contact info hidden'}
                  </span>
                </div>
              );
            })
          )}
        </div>

        {isDead ? (
          <p className="text-xs text-muted-foreground">
            This booking is {status.toLowerCase()}; messaging is closed.
          </p>
        ) : (
          <form onSubmit={onSubmit} className="flex gap-2">
            <Input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Write a message…"
              maxLength={2000}
              disabled={send.isPending}
            />
            <Button type="submit" disabled={send.isPending || !draft.trim()}>
              {send.isPending ? 'Sending…' : 'Send'}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
