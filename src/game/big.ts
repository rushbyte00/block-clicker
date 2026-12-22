/**
 * BigNum — arbitrary-magnitude floating point used for coins so they can be
 * "endless" like an idle/roblox-style game. Internally stored as
 * `mantissa * 10^exponent` with `1 <= mantissa < 10`, so values far beyond
 * JavaScript's `Number.MAX_VALUE` (~1e308) are supported without overflowing
 * to Infinity.
 */

const MAX_MANT_MAGNITUDE = 1e15; // ~15 significant digits

export class BigNum {
  m: number; // mantissa 1 <= m < 10 (0 means zero)
  e: number; // exponent

  private constructor(m: number, e: number) {
    this.m = m;
    this.e = e;
  }

  static ZERO = new BigNum(0, 0);
  static ONE = new BigNum(1, 0);

  /** Build a BigNum from a plain JS number (or an existing BigNum clone). */
  static from(n: number): BigNum {
    if (!isFinite(n)) return n > 0 ? new BigNum(9.99, 1e9) : n < 0 ? new BigNum(-9.99, 1e9) : BigNum.ZERO;
    if (n === 0) return BigNum.ZERO;
    const neg = n < 0;
    const abs = Math.abs(n);
    const e = Math.floor(Math.log10(abs));
    const m = abs / Math.pow(10, e);
    return new BigNum(neg ? -m : m, e);
  }

  static fromBig(b: BigNum): BigNum {
    return new BigNum(b.m, b.e);
  }

  isZero(): boolean {
    return this.m === 0;
  }

  isNegative(): boolean {
    return this.m < 0;
  }

  /** Absolute value as a new BigNum. */
  abs(): BigNum {
    return new BigNum(Math.abs(this.m), this.e);
  }

  private normalize(): BigNum {
    if (this.m === 0) return BigNum.ZERO;
    let m = this.m;
    let e = this.e;
    while (Math.abs(m) >= 10) { m /= 10; e += 1; }
    while (Math.abs(m) < 1) { m *= 10; e -= 1; }
    // Round down excess precision to keep mantissa from bloating.
    if (Math.abs(m) >= MAX_MANT_MAGNITUDE) {
      const mag = Math.floor(Math.log10(Math.abs(m)));
      const scale = Math.pow(10, mag - Math.min(15, mag));
      m = Math.round(m / scale) * scale;
    }
    return new BigNum(m, e);
  }

  /** value = mantissa * 10^exponent; handle huge/small exponents. */
  add(o: BigNum | number): BigNum {
    const b = o instanceof BigNum ? o : BigNum.from(o);
    if (this.isZero()) return BigNum.fromBig(b);
    if (b.isZero()) return BigNum.fromBig(this);
    if (Math.abs(this.e - b.e) >= 18) {
      // Far apart in scale — the smaller contributes essentially nothing.
      // Keep the operand with the higher exponent (larger magnitude); mantissas
      // are in [1,10) so the larger `e` always dominates, regardless of sign.
      return this.e > b.e ? BigNum.fromBig(this) : BigNum.fromBig(b);
    }
    // Align to lowest exponent.
    const e = Math.min(this.e, b.e);
    const a = this.m * Math.pow(10, this.e - e);
    const c = b.m * Math.pow(10, b.e - e);
    return new BigNum(a + c, e).normalize();
  }

  sub(o: BigNum | number): BigNum {
    const b = o instanceof BigNum ? o : BigNum.from(o);
    return this.add(new BigNum(-b.m, b.e));
  }

  mul(o: BigNum | number): BigNum {
    const b = o instanceof BigNum ? o : BigNum.from(o);
    return new BigNum(this.m * b.m, this.e + b.e).normalize();
  }

  div(o: BigNum | number): BigNum {
    const b = o instanceof BigNum ? o : BigNum.from(o);
    if (b.isZero()) return BigNum.from(this.m > 0 ? Number.MAX_VALUE : -Number.MAX_VALUE);
    return new BigNum(this.m / b.m, this.e - b.e).normalize();
  }

  /** Integer power with a plain exponent; supports huge results. */
  pow(k: number): BigNum {
    if (k === 0) return BigNum.ONE;
    const sign = this.isNegative() && Math.abs(k % 2) === 1 ? -1 : 1;
    // log10(x^k) = log10(x) * k
    const log10 = this.log10Abs();
    const eFull = log10 * k;
    const e = Math.floor(eFull);
    const m = Math.pow(10, eFull - e);
    return new BigNum(sign * m, e).normalize();
  }

  private log10(x: BigNum): number {
    if (x.m === 0) return -Infinity;
    return Math.log10(Math.abs(x.m)) + x.e;
  }

  /** Floor of log10 of the absolute value (e.g. for prestige reward calcs). */
  log10Abs(): number {
    return this.log10(this.abs());
  }

  cmp(o: BigNum | number): number {
    const b = o instanceof BigNum ? o : BigNum.from(o);
    const aNeg = this.isNegative();
    const bNeg = b.isNegative();
    if (aNeg !== bNeg) return aNeg ? -1 : 1;
    if (aNeg && bNeg) return this.abs().cmp(b.abs()) * -1;
    if (this.isZero() || b.isZero()) {
      if (this.isZero() && b.isZero()) return 0;
      return this.isZero() ? -1 : 1;
    }
    if (this.e !== b.e) return this.e > b.e ? 1 : -1;
    if (this.m === b.m) return 0;
    return this.m > b.m ? 1 : -1;
  }

  gte(o: BigNum | number): boolean { return this.cmp(o) >= 0; }
  gt(o: BigNum | number): boolean { return this.cmp(o) > 0; }
  lt(o: BigNum | number): boolean { return this.cmp(o) < 0; }
  lte(o: BigNum | number): boolean { return this.cmp(o) <= 0; }
  eq(o: BigNum | number): boolean { return this.cmp(o) === 0; }

  /** Clamp to a plain JS number (used for reward dropdowns; may saturate). */
  toNumber(): number {
    if (this.isZero()) return 0;
    if (this.e > 308) return this.isNegative() ? -Infinity : Infinity;
    if (this.e < -308) return 0;
    return this.m * Math.pow(10, this.e);
  }

  toString(): string {
    return `${this.m}e${this.e}`;
  }

  /** Serialize for localStorage — a compact {m,e} tag so it round-trips losslessly. */
  toJSON(): any {
    return { bm: this.m, be: this.e, z: this.isZero() };
  }

  /** Rebuild a BigNum from a plain number, BigNum, or a serialized BigNum. */
  static parse(val: unknown): BigNum {
    if (val instanceof BigNum) return val;
    if (val && typeof val === 'object' && 'bm' in (val as any)) {
      const v = val as any;
      if (v.z) return BigNum.ZERO;
      return new BigNum(v.bm, v.be).normalize();
    }
    const n = Number(val ?? 0);
    return BigNum.from(n);
  }
}

/** Convert a plain number or BigNum into a BigNum. */
export function toBig(val: number | BigNum): BigNum {
  return val instanceof BigNum ? val : BigNum.from(val);
}