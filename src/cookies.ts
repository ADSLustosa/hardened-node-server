const MAX_COOKIE_HEADER_LENGTH = 4096;
const TOKEN = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;
const SAFE_VALUE = /^[A-Za-z0-9_-]*$/;

export function parseCookies(header: string | undefined): Map<string, string> {
  const cookies = new Map<string, string>();

  if (header === undefined || header.length > MAX_COOKIE_HEADER_LENGTH) {
    return cookies;
  }

  for (const pair of header.split(';')) {
    const separator = pair.indexOf('=');
    if (separator <= 0) {
      continue;
    }

    const name = pair.slice(0, separator).trim();
    const value = pair.slice(separator + 1).trim();

    if (!TOKEN.test(name) || cookies.has(name)) {
      continue;
    }
    cookies.set(name, value);
  }

  return cookies;
}

export function serializeCookie(name: string, value: string, maxAgeSeconds: number): string {
  if (!TOKEN.test(name) || !SAFE_VALUE.test(value) || !Number.isInteger(maxAgeSeconds) || maxAgeSeconds < 0) {
    throw new Error('refusing to serialize an unsafe cookie');
  }

  return `${name}=${value}; Path=/; Max-Age=${maxAgeSeconds}; HttpOnly; Secure; SameSite=Strict`;
}
