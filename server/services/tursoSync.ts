import { createClient, type Client, type InStatement, type InValue } from '@libsql/client/http';
import type { DatabaseSync } from 'node:sqlite';
import { isRealEnvValue } from '../utils/env.ts';

/**
 * Explicit allowlist of all persisted application tables.
 * Keeping this hardcoded prevents any dynamic SQL identifier interpolation.
 */
export const TURSO_SYNC_TABLES = [
  'kv_collections',
  'products',
  'inventory_ledger',
  'orders',
  'payment_logs',
  'refunds',
  'coupons',
  'customers',
  'reviews',
  'consultations',
  'pod_requests',
  'support_tickets',
  'contact_submissions',
  'newsletter_subscribers',
  'articles',
  'audit_logs',
  'otp_challenges',
  'admin_accounts',
  'in_house_sales',
  'sales_partners',
  'outsourced_sales',
  'partner_payouts',
  'analytics_events',
  'schema_migrations',
] as const;

export interface TursoConfig {
  url: string;
  authToken?: string;
  hostLabel: string;
}

const SYNC_META_DDL = `
CREATE TABLE IF NOT EXISTS _turso_sync_meta (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  version INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL
);
INSERT OR IGNORE INTO _turso_sync_meta (id, version, updated_at)
VALUES (1, 1, '1970-01-01T00:00:00.000Z');
`;

const MUTATION_SQL_RE = /^\s*(INSERT|UPDATE|DELETE|REPLACE)\b/i;

export function getTursoConfig(): TursoConfig | null {
  const rawUrl = process.env.TURSO_DATABASE_URL?.trim();
  if (!isRealEnvValue(rawUrl)) return null;

  let parsed: URL;
  try {
    // Normalize libsql:// to https:// so @libsql/client/http always uses stateless HTTPS on serverless runtimes
    const normalized = rawUrl!.replace(/^libsql:\/\//i, 'https://');
    parsed = new URL(normalized);
  } catch {
    throw new Error('TURSO_DATABASE_URL is not a valid URL.');
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('TURSO_DATABASE_URL must use libsql://, https://, or http://.');
  }

  const rawToken = process.env.TURSO_AUTH_TOKEN?.trim();
  const authToken = isRealEnvValue(rawToken) ? rawToken : undefined;

  return {
    url: parsed.toString().replace(/\/$/, ''),
    authToken,
    hostLabel: parsed.host,
  };
}

function toLibsqlValue(value: unknown): InValue {
  if (value === undefined || value === null) return null;
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'bigint') {
    return value;
  }
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (value instanceof Uint8Array) return value;
  if (Buffer.isBuffer(value)) return new Uint8Array(value);
  return String(value);
}

function toSqliteValue(value: unknown): string | number | bigint | Uint8Array | null {
  if (value === undefined || value === null) return null;
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'bigint') {
    return value;
  }
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  if (ArrayBuffer.isView(value)) {
    return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  }
  return String(value);
}

export class TursoSyncAdapter {
  public readonly hostLabel: string;
  private readonly client: Client;
  private lastSyncedVersion = 0;
  private lastCheckMs = 0;
  private inTransaction = false;
  private txBuffer: InStatement[] = [];
  private pendingQueue: InStatement[] = [];
  private flushInFlight: Promise<void> | null = null;
  private pullInFlight: Promise<boolean> | null = null;
  private suppressCapture = false;

  constructor(config: TursoConfig, customClient?: Client) {
    this.hostLabel = config.hostLabel;
    this.client =
      customClient ||
      createClient({
        url: config.url,
        authToken: config.authToken,
      });
  }

  public get hasPendingWrites(): boolean {
    return this.pendingQueue.length > 0;
  }

  public get pendingCount(): number {
    return this.pendingQueue.length;
  }

  public get version(): number {
    return this.lastSyncedVersion;
  }

  public setSuppressCapture(flag: boolean): void {
    this.suppressCapture = flag;
  }

  public isCapturing(): boolean {
    return !this.suppressCapture;
  }

  public handleTransactionControl(sql: string): void {
    if (this.suppressCapture) return;
    const upper = sql.trim().toUpperCase();
    if (upper.startsWith('BEGIN')) {
      this.inTransaction = true;
      this.txBuffer = [];
      return;
    }
    if (upper.startsWith('COMMIT') || upper.startsWith('END')) {
      if (this.txBuffer.length > 0) {
        this.pendingQueue.push(...this.txBuffer);
        this.txBuffer = [];
      }
      this.inTransaction = false;
      return;
    }
    if (upper.startsWith('ROLLBACK')) {
      this.txBuffer = [];
      this.inTransaction = false;
    }
  }

  public recordStatement(sql: string, rawArgs: unknown[]): void {
    if (this.suppressCapture) return;
    if (!MUTATION_SQL_RE.test(sql)) return;
    if (sql.includes('_turso_sync_meta')) return;

    const stmt: InStatement = {
      sql,
      args: rawArgs.map(toLibsqlValue),
    };

    if (this.inTransaction) {
      this.txBuffer.push(stmt);
    } else {
      this.pendingQueue.push(stmt);
    }
  }

  public async ensureRemoteSchema(schemaSql: string): Promise<void> {
    await this.client.executeMultiple(SYNC_META_DDL);
    await this.client.executeMultiple(schemaSql);
  }

  private async fetchRemoteVersion(): Promise<number> {
    const rs = await this.client.execute('SELECT version FROM _turso_sync_meta WHERE id = 1');
    const raw = rs.rows[0]?.version;
    const num = Number(raw ?? 1);
    return Number.isFinite(num) && num >= 1 ? num : 1;
  }

  public async hydrateLocal(localDb: DatabaseSync): Promise<{ hydratedTables: number; remoteVersion: number }> {
    const remoteVersion = await this.fetchRemoteVersion();
    const tableSnapshots: Array<{ table: string; columns: string[]; rows: Array<Array<string | number | bigint | Uint8Array | null>> }> = [];

    for (const table of TURSO_SYNC_TABLES) {
      const rs = await this.client.execute(`SELECT * FROM ${table}`);
      if (rs.rows.length === 0) {
        tableSnapshots.push({ table, columns: rs.columns, rows: [] });
        continue;
      }
      const rows = rs.rows.map((row) => rs.columns.map((_, idx) => toSqliteValue(row[idx])));
      tableSnapshots.push({ table, columns: rs.columns, rows });
    }

    const prevSuppress = this.suppressCapture;
    this.suppressCapture = true;
    try {
      localDb.exec('PRAGMA foreign_keys = OFF;');
      localDb.exec('BEGIN IMMEDIATE');
      try {
        let hydratedTables = 0;
        for (const snap of tableSnapshots) {
          localDb.exec(`DELETE FROM ${snap.table}`);
          if (snap.rows.length === 0 || snap.columns.length === 0) continue;
          const colList = snap.columns.map((c) => `"${c.replace(/"/g, '""')}"`).join(', ');
          const placeholders = snap.columns.map(() => '?').join(', ');
          const insertStmt = localDb.prepare(`INSERT OR REPLACE INTO ${snap.table} (${colList}) VALUES (${placeholders})`);
          for (const rowVals of snap.rows) {
            insertStmt.run(...rowVals);
          }
          hydratedTables += 1;
        }
        localDb.exec('COMMIT');
        this.lastSyncedVersion = remoteVersion;
        this.lastCheckMs = Date.now();
        return { hydratedTables, remoteVersion };
      } catch (err) {
        try {
          localDb.exec('ROLLBACK');
        } catch {
          // ignore rollback error
        }
        throw err;
      } finally {
        localDb.exec('PRAGMA foreign_keys = ON;');
      }
    } finally {
      this.suppressCapture = prevSuppress;
    }
  }

  public async pullIfRemoteNewer(localDb: DatabaseSync, minIntervalMs = 1500): Promise<boolean> {
    if (this.pendingQueue.length > 0 || this.inTransaction) return false;
    if (Date.now() - this.lastCheckMs < minIntervalMs) return false;
    if (this.pullInFlight) return this.pullInFlight;

    this.pullInFlight = (async () => {
      try {
        const remoteVersion = await this.fetchRemoteVersion();
        this.lastCheckMs = Date.now();
        if (remoteVersion > this.lastSyncedVersion) {
          await this.hydrateLocal(localDb);
          return true;
        }
        return false;
      } finally {
        this.pullInFlight = null;
      }
    })();

    return this.pullInFlight;
  }

  public async flush(): Promise<void> {
    if (this.pendingQueue.length === 0) return;
    if (this.flushInFlight) {
      await this.flushInFlight;
      if (this.pendingQueue.length === 0) return;
    }

    const batchToSend = this.pendingQueue.splice(0, this.pendingQueue.length);
    const statements: InStatement[] = [
      ...batchToSend,
      {
        sql: 'UPDATE _turso_sync_meta SET version = version + 1, updated_at = ? WHERE id = 1',
        args: [new Date().toISOString()],
      },
    ];

    this.flushInFlight = (async () => {
      try {
        const results = await this.client.batch(statements, 'write');
        void results;
        const remoteVersion = await this.fetchRemoteVersion();
        this.lastSyncedVersion = Math.max(this.lastSyncedVersion + 1, remoteVersion);
        this.lastCheckMs = Date.now();
      } catch (err) {
        // Put unsent statements back at the front so a transient network issue does not silently drop writes
        this.pendingQueue.unshift(...batchToSend);
        throw err;
      } finally {
        this.flushInFlight = null;
      }
    })();

    return this.flushInFlight;
  }

  public close(): void {
    try {
      this.client.close();
    } catch {
      // ignore close errors
    }
  }
}
