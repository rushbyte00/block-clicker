import { BigNum } from './big';

const SUFFIXES = [
  '', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No',
  'Dc', 'UDc', 'DDc', 'TDc', 'QaDc', 'QiDc',
];

type Num = number | BigNum;

function toParts(n: Num): { m: number; e: number; neg: boolean; zero: boolean } {
  if (n instanceof BigNum) {
    return { m: n.m, e: n.e, neg: n.isNegative(), zero: n.isZero() };
  }
  if (!isFinite(n)) return { m: n > 0 ? 9.99 : -9.99, e: 1e9, neg: n < 0, zero: false };
  if (n === 0) return { m: 0, e: 0, neg: false, zero: true };
  const neg = n < 0;
  const abs = Math.abs(n);
  const e = Math.floor(Math.log10(abs));
  return { m: abs / Math.pow(10, e), e, neg, zero: false };
}

/** Compact number formatting with suffixes (K, M, B, ...). Supports endless BigNum. */
const fmtCache = new Map<string, string>();
export function fmt(n: Num): string {
  const p = toParts(n);
  if (p.zero) return '0';
  if (p.e > 1e8) return p.neg ? '-∞' : '∞';
  const sign = p.neg ? '-' : '';
  if (p.e < 3) {
    const val = p.m * Math.pow(10, p.e);
    return sign + (Number.isInteger(val) ? val.toString() : val.toFixed(1));
  }
  // Same mantissa/exponent yields the same text — check the cache before doing
  // any formatting work (hot: coin displays are re-formatted several times per
  // second on the idle loop).
  const key = `${p.m}|${p.e}|${p.neg}`;
  const cached = fmtCache.get(key);
  if (cached !== undefined) return cached;
  const tier = Math.floor(p.e / 3);
  const suffix = SUFFIXES[tier] ?? `e${tier * 3}`;
  const scaled = p.m * Math.pow(10, p.e - tier * 3);
  const decimals = scaled < 10 ? 2 : scaled < 100 ? 1 : 0;
  const out = sign + scaled.toFixed(decimals) + suffix;
  if (fmtCache.size > 4096) fmtCache.clear();
  fmtCache.set(key, out);
  return out;
}

/** Format whole-number coins (no decimals under 1000). */
export function fmtCoins(n: Num): string {
  const p = toParts(n);
  if (p.zero) return '0';
  if (p.e < 3) return String(Math.floor(p.m * Math.pow(10, p.e)));
  return fmt(n);
}

/** Percentage (0-100) of `part` toward `total`, safe with BigNum. */
export function progress(part: Num, total: Num): number {
  const p = toParts(part);
  const t = toParts(total);
  if (t.zero) return 100;
  if (p.zero) return 0;
  const pct = Math.pow(10, (p.e - t.e)) * (p.m / t.m) * 100;
  return Math.max(0, Math.min(100, pct));
}

export function fmtTime(seconds: number): string {
  if (seconds <= 0) return '0s';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}