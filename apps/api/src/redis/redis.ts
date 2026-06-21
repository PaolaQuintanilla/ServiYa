import 'dotenv/config';
import { createClient } from 'redis';

// Shared Redis client for Better Auth secondaryStorage (sessions + rate-limit
// counters). Created at module load; redis v6 queues commands until connected.
export const redis = createClient({
  url: process.env.REDIS_URL ?? 'redis://localhost:6379',
});

redis.on('error', (err: Error) => {
  console.error('[redis]', err.message);
});

void redis.connect();
