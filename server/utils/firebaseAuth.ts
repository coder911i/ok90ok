import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const FIREBASE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

interface CertCache {
  certs: Record<string, string>;
  expiresAtMs: number;
}

let certCache: CertCache | null = null;
let cachedFirebaseProjectId: string | null | undefined;

export function getConfiguredFirebaseProjectId(): string | null {
  const envId = process.env.FIREBASE_PROJECT_ID?.trim();
  if (envId && !envId.includes('placeholder') && !envId.includes('remixed-project-id')) {
    return envId;
  }
  if (cachedFirebaseProjectId !== undefined) {
    return cachedFirebaseProjectId;
  }
  try {
    const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as { projectId?: string };
      const pid = parsed.projectId?.trim();
      if (pid && pid !== 'remixed-project-id') {
        cachedFirebaseProjectId = pid;
        return pid;
      }
    }
  } catch {
    // Ignore malformed or absent config
  }
  cachedFirebaseProjectId = null;
  return null;
}

async function fetchFirebasePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (certCache && certCache.expiresAtMs > now + 10_000) {
    return certCache.certs;
  }
  const resp = await fetch(FIREBASE_CERTS_URL, { signal: AbortSignal.timeout(5000) });
  if (!resp.ok) {
    throw new Error(`Unable to fetch Firebase verification certificates (${resp.status})`);
  }
  const certs = (await resp.json()) as Record<string, string>;
  const cc = resp.headers.get('cache-control') || '';
  const maxAgeMatch = cc.match(/max-age=(\d+)/i);
  const ttlSec = maxAgeMatch ? Math.max(60, Number(maxAgeMatch[1])) : 3600;
  certCache = { certs, expiresAtMs: now + ttlSec * 1000 };
  return certs;
}

function decodeBase64UrlJson<T>(segment: string): T | null {
  try {
    const raw = Buffer.from(segment, 'base64url').toString('utf8');
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export interface VerifiedFirebaseUser {
  uid: string;
  email: string;
  name: string;
  picture?: string;
  emailVerified: boolean;
}

export async function verifyFirebaseIdToken(
  idToken: string
): Promise<{ ok: true; user: VerifiedFirebaseUser } | { ok: false; reason: string }> {
  const projectId = getConfiguredFirebaseProjectId();
  if (!projectId) {
    return { ok: false, reason: 'Firebase project is not configured.' };
  }

  const parts = idToken.split('.');
  if (parts.length !== 3) {
    return { ok: false, reason: 'Malformed Firebase ID token.' };
  }
  const [encodedHeader, encodedPayload, encodedSignature] = parts;
  const header = decodeBase64UrlJson<{ alg?: string; kid?: string }>(encodedHeader);
  const payload = decodeBase64UrlJson<{
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    auth_time?: number;
    email?: string;
    email_verified?: boolean;
    name?: string;
    picture?: string;
  }>(encodedPayload);

  if (!header || !payload || header.alg !== 'RS256' || !header.kid) {
    return { ok: false, reason: 'Unsupported Firebase token header.' };
  }

  const certs = await fetchFirebasePublicCerts();
  const pem = certs[header.kid];
  if (!pem) {
    return { ok: false, reason: 'Unknown Firebase signing key.' };
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${encodedHeader}.${encodedPayload}`);
  verifier.end();
  const sigBuf = Buffer.from(encodedSignature, 'base64url');
  if (!verifier.verify(pem, sigBuf)) {
    return { ok: false, reason: 'Invalid Firebase ID token signature.' };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (payload.aud !== projectId) {
    return { ok: false, reason: 'Firebase token audience mismatch.' };
  }
  if (payload.iss !== `https://securetoken.google.com/${projectId}`) {
    return { ok: false, reason: 'Firebase token issuer mismatch.' };
  }
  if (!payload.exp || payload.exp <= nowSec) {
    return { ok: false, reason: 'Firebase session token has expired. Please sign in again.' };
  }
  if (!payload.iat || payload.iat > nowSec + 300) {
    return { ok: false, reason: 'Firebase token issued-at timestamp is invalid.' };
  }
  if (!payload.sub || typeof payload.sub !== 'string' || payload.sub.length > 128) {
    return { ok: false, reason: 'Firebase token subject is invalid.' };
  }
  if (!payload.email) {
    return { ok: false, reason: 'Google account did not return an email address.' };
  }

  return {
    ok: true,
    user: {
      uid: payload.sub,
      email: payload.email.toLowerCase(),
      name: payload.name?.trim() || payload.email.split('@')[0],
      picture: payload.picture,
      emailVerified: Boolean(payload.email_verified),
    },
  };
}
