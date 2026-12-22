# Block Clicker Leaderboard Worker

Optional Cloudflare Workers backend for the shared online leaderboard.

A single global Durable Object (`LeaderboardDO`) owns a SQLite table of entries,
so submissions are strongly consistent. The game client never depends on this
worker to run — if it is unreachable or `.env` is not configured, the local
leaderboard is used instead.

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/leaderboard` | Returns the top entries sorted by total earned |
| `POST` | `/api/submit` | Creates or updates the caller's leaderboard entry |
| `POST` | `/api/admin/clear` | Clears all entries (requires `ADMIN_TOKEN` when configured) |
| `GET` | `/` or `/health` | Health/status response |

## Requirements

- A Cloudflare account with Workers and Durable Objects enabled (SQLite-backed
  Durable Objects are on the free plan)
- Node.js 20+

## Local development

```bash
cd worker
npm install
npm run dev       # wrangler dev
npm run typecheck # tsc --noEmit
```

Point the game at your local worker by setting `VITE_LEADERBOARD_URL` in the
root `.env` file.

## Deploying

```bash
cd worker
npx wrangler login
npx wrangler secret put ADMIN_TOKEN   # optional — protects /api/admin/clear
npm run deploy
```

After deploying, update `VITE_LEADERBOARD_URL` in the root `.env` to your
worker URL (for example `https://block-clicker-leaderboard.<subdomain>.workers.dev`)
and rebuild the game.

`wrangler.jsonc` defines the Durable Object binding (`LEADERBOARD`) and the
SQLite migration. Keep the existing migration tag when adding new ones.
