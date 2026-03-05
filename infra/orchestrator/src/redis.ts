import Redis from 'ioredis';

const REDIS_URL = process.env.REDIS_URL ?? 'redis://127.0.0.1:6379';

export function createRedisSubscriber(): Redis {
  const client = new Redis(REDIS_URL, { lazyConnect: true });

  client.on('error', err => console.error('[redis] error', err.message));
  client.on('connect', () => console.log('[redis] connected', REDIS_URL));

  return client;
}
