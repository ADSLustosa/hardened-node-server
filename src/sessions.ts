import { randomBytes } from 'node:crypto';

export const SESSION_COOKIE = '__Host-sid';
export const SESSION_TTL_SECONDS = 30 * 60;

const SESSION_ID = /^[A-Za-z0-9_-]{43}$/;

export interface SessionStore {
  create(): string;
  isActive(id: string | undefined): boolean;
  destroy(id: string | undefined): void;
}

export interface SessionStoreOptions {
  ttlSeconds?: number;
  now?: () => number;
}

export function createSessionStore(options: SessionStoreOptions = {}): SessionStore {
  const ttlMs = (options.ttlSeconds ?? SESSION_TTL_SECONDS) * 1000;
  const now = options.now ?? Date.now;
  const expiresAt = new Map<string, number>();

  function purgeExpired(): void {
    const current = now();
    for (const [id, expiry] of expiresAt) {
      if (current >= expiry) {
        expiresAt.delete(id);
      }
    }
  }

  function isActive(id: string | undefined): boolean {
    if (id === undefined || !SESSION_ID.test(id)) {
      return false;
    }

    const expiry = expiresAt.get(id);
    if (expiry === undefined) {
      return false;
    }

    if (now() >= expiry) {
      expiresAt.delete(id);
      return false;
    }

    return true;
  }

  return {
    create: () => {
      purgeExpired();
      const id = randomBytes(32).toString('base64url');
      expiresAt.set(id, now() + ttlMs);
      return id;
    },
    isActive,
    destroy: (id) => {
      if (id !== undefined) {
        expiresAt.delete(id);
      }
    },
  };
}
