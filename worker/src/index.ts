import { DurableObject } from "cloudflare:workers";

export interface Env {
  LEADERBOARD: DurableObjectNamespace<LeaderboardDO>;
  ADMIN_TOKEN?: string;
}

export interface BoardRow {
  profileId: string;
  name: string;
  total_m: number;
  total_e: number;
  rebirths: number;
  ascensions: number;
  playtimeSec: number;
}

/**
 * Single global Durable Object owning the leaderboard table (SQLite).
 * A single DO keeps rankings strongly consistent and avoids leaderboard races
 * between concurrently-submitting players; it easily handles the small write
 * volume of an idle game.
 */
export class LeaderboardDO extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS entries (
          profile_id    TEXT PRIMARY KEY,
          name          TEXT NOT NULL,
          total_m       REAL NOT NULL,
          total_e       INTEGER NOT NULL,
          rebirths      INTEGER NOT NULL,
          ascensions    INTEGER NOT NULL,
          playtime_sec  INTEGER NOT NULL,
          updated_at    INTEGER NOT NULL
        )
      `);
      this.ctx.storage.sql.exec(`
        CREATE INDEX IF NOT EXISTS idx_points ON entries (total_e DESC, total_m DESC)
      `);
    });
  }

  async submit(row: BoardRow): Promise<void> {
    this.ctx.storage.sql.exec(
      `INSERT INTO entries (profile_id, name, total_m, total_e, rebirths, ascensions, playtime_sec, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(profile_id) DO UPDATE SET
         name          = excluded.name,
         total_m       = excluded.total_m,
         total_e       = excluded.total_e,
         rebirths      = excluded.rebirths,
         ascensions    = excluded.ascensions,
         playtime_sec  = excluded.playtime_sec,
         updated_at    = excluded.updated_at`,
      row.profileId,
      row.name,
      row.total_m,
      row.total_e,
      row.rebirths,
      row.ascensions,
      row.playtimeSec,
      Date.now(),
    );
  }

  list(limit: number): BoardRow[] {
    const rows = this.ctx.storage.sql.exec<{
      profile_id: string;
      name: string;
      total_m: number;
      total_e: number;
      rebirths: number;
      ascensions: number;
      playtime_sec: number;
    }>(
      `SELECT profile_id, name, total_m, total_e, rebirths, ascensions, playtime_sec
       FROM entries
       ORDER BY total_e DESC, total_m DESC
       LIMIT ?`,
      limit,
    ).toArray();

    return rows.map((r) => ({
      profileId: r.profile_id,
      name: r.name,
      total_m: r.total_m,
      total_e: r.total_e,
      rebirths: r.rebirths,
      ascensions: r.ascensions,
      playtimeSec: r.playtime_sec,
    }));
  }

  count(): number {
    const row = this.ctx.storage.sql
      .exec<{ n: number }>("SELECT COUNT(*) AS n FROM entries")
      .one();
    return row.n ?? 0;
  }

  async clear(): Promise<number> {
    const row = this.ctx.storage.sql
      .exec<{ n: number }>("SELECT COUNT(*) AS n FROM entries")
      .one();
    this.ctx.storage.sql.exec("DELETE FROM entries");
    return row.n ?? 0;
  }
}

/* ------------------------------------------------------------------ */
/*  HTTP API                                                          */
/* ------------------------------------------------------------------ */

const MAX_LIMIT = 100;
const MAX_NAME = 24;
const SUBMIT_WINDOW_MS = 10 * 60 * 1000;
const SUBMIT_PER_WINDOW = 60;

const submissions = new Map<string, number[]>();

function corsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get("Origin");
  return {
    "Access-Control-Allow-Origin": origin ?? "*",
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Cache-Control": "no-store",
  };
}

function finiteNumber(v: unknown): number | null {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function isInt(v: unknown, max: number): number | null {
  const n = finiteNumber(v);
  if (n === null || !Number.isSafeInteger(n)) return null;
  return Math.abs(n) <= max ? n : null;
}

function rowFromBody(body: Record<string, unknown>): BoardRow | string {
  const profileId = typeof body.profileId === "string" ? body.profileId.trim() : "";
  const name = typeof body.name === "string" ? body.name.replace(/[\u0000-\u001f\u007f]/g, "").trim() : "";
  const totalM = finiteNumber(body.total_m);
  const totalE = isInt(body.total_e, 1_000_000);
  const rebirths = isInt(body.rebirths, 1_000_000_000);
  const ascensions = isInt(body.ascensions, 1_000_000_000);
  const playtimeSec = isInt(body.playtimeSec, 1_000_000_000_000);

  if (!profileId || profileId.length > 64) return "profileId must be 1-64 characters";
  if (!name || name.length > MAX_NAME) return `name must be 1-${MAX_NAME} characters`;
  if (totalM === null || Math.abs(totalM) >= 1000) return "total_m must be the BigNum mantissa (< 1000)";
  if (totalE === null || rebirths === null || ascensions === null || playtimeSec === null) {
    return "numeric fields are invalid";
  }
  return { profileId, name, total_m: totalM, total_e: totalE, rebirths, ascensions, playtimeSec };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const headers = corsHeaders(request);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });

    const url = new URL(request.url);
    const id = env.LEADERBOARD.idFromName("block-clicker-leaderboard");
    const stub = env.LEADERBOARD.get(id);

    if (url.pathname === "/api/leaderboard" && request.method === "GET") {
      const raw = Number(url.searchParams.get("limit") ?? MAX_LIMIT);
      const limit = Math.max(1, Math.min(MAX_LIMIT, Number.isFinite(raw) ? Math.floor(raw) : MAX_LIMIT));
      return Response.json({ ok: true, entries: await stub.list(limit) }, { headers });
    }

    if (url.pathname === "/api/submit" && request.method === "POST") {
      const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
      const now = Date.now();
      const recent = (submissions.get(ip) ?? []).filter((t) => now - t < SUBMIT_WINDOW_MS);
      if (recent.length >= SUBMIT_PER_WINDOW) {
        return Response.json({ ok: false, error: "rate-limited" }, { status: 429, headers });
      }
      recent.push(now);
      submissions.set(ip, recent);

      let body: Record<string, unknown>;
      try {
        body = (await request.json()) as Record<string, unknown>;
      } catch {
        return Response.json({ ok: false, error: "invalid JSON body" }, { status: 400, headers });
      }
      const rowOrError = rowFromBody(body);
      if (typeof rowOrError === "string") {
        return Response.json({ ok: false, error: rowOrError }, { status: 400, headers });
      }
      await stub.submit(rowOrError);
      return Response.json({ ok: true }, { headers });
    }

    if (url.pathname === "/api/admin/clear" && request.method === "POST") {
      const token = request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
      if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) {
        return Response.json({ ok: false, error: "unauthorized" }, { status: 401, headers });
      }
      const cleared = await stub.clear();
      return Response.json({ ok: true, cleared }, { headers });
    }

    if (url.pathname === "/" || url.pathname === "/health") {
      return Response.json({ ok: true, service: "block-clicker-leaderboard" }, { headers });
    }

    return new Response("Not found", { status: 404, headers });
  },
};