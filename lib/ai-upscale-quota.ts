import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import { sql } from 'drizzle-orm';
import { db } from '@/lib/db';

const GLOBAL_DAILY_LIMIT = 40;
const CLIENT_DAILY_LIMIT = 6;

let tableInitialization: Promise<void> | undefined;

export class AiUpscaleLimitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AiUpscaleLimitError';
  }

  get retryAfterSeconds(): number {
    const now = new Date();
    const nextMidnight = Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() + 1,
    );
    return Math.ceil((nextMidnight - now.getTime()) / 1000);
  }
}

function clientBucket(request: Request): string {
  if (process.env.VERCEL !== '1') return 'client:unknown';

  // Vercel sets this header at its edge. Never trust caller-supplied IP headers.
  const ip = request.headers.get('x-vercel-forwarded-for')?.trim();
  if (!ip || !isIP(ip)) return 'client:unknown';

  const salt = process.env.AI_UPSCALE_QUOTA_SALT || process.env.REPLICATE_API_TOKEN;
  if (!salt) throw new Error('AI image quota is unavailable');

  const digest = createHmac('sha256', salt).update(ip).digest('hex');
  return `client:${digest}`;
}

function ensureQuotaTable(): Promise<void> {
  if (!tableInitialization) {
    tableInitialization = db.transaction(async (tx) => {
      // Cold instances may initialize this table concurrently.
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext('ai_upscale_daily_usage'), 0)`);
      await tx.execute(sql`
        create table if not exists ai_upscale_daily_usage (
          usage_day date not null,
          bucket text not null,
          attempts integer not null check (attempts > 0),
          primary key (usage_day, bucket)
        )
      `);
      await tx.execute(sql`
        delete from ai_upscale_daily_usage
        where usage_day < (current_timestamp at time zone 'UTC')::date - 2
      `);
    }).catch((error: unknown) => {
      tableInitialization = undefined;
      throw error;
    });
  }
  return tableInitialization;
}

export async function reserveAiUpscale(request: Request): Promise<void> {
  const client = clientBucket(request);
  await ensureQuotaTable();

  await db.transaction(async (tx) => {
    const reserveBucket = (bucket: string, limit: number) => tx.execute(sql`
      insert into ai_upscale_daily_usage (usage_day, bucket, attempts)
      values ((current_timestamp at time zone 'UTC')::date, ${bucket}, 1)
      on conflict (usage_day, bucket) do update
        set attempts = ai_upscale_daily_usage.attempts + 1
        where ai_upscale_daily_usage.attempts < ${limit}
      returning attempts
    `);

    // Reserve in the same order for every request and roll back both on rejection.
    const global = await reserveBucket('global', GLOBAL_DAILY_LIMIT);
    if (global.rows.length === 0) {
      throw new AiUpscaleLimitError('The daily AI image limit has been reached. Try again after midnight UTC.');
    }

    const personal = await reserveBucket(client, CLIENT_DAILY_LIMIT);
    if (personal.rows.length === 0) {
      throw new AiUpscaleLimitError('You have reached your daily AI image limit. Try again after midnight UTC.');
    }
  });
}
