// Bộ sinh số của game (lua/common/base.lua, 2024-09-14): LCG 214013/2531011 mod 131072.
// `randInt(radix, seed)`: radix ≤ 1 trả 0 và không tiêu số; có `seed` thì gieo lại từ đó.
export class GameRng {
  state: number;
  constructor(seed = 1) { this.state = seed; }
  randInt(radix: number, seed?: number) {
    if (!radix || radix <= 1) return 0;
    let s = seed ?? this.state;
    s = (214013 * s + 2531011) % 131072;
    this.state = s;
    return s % radix;
  }
  // rate ≤ 1 là tỉ lệ (nhân radix rồi làm tròn xuống); rate ≥ radix luôn trúng mà không tiêu số.
  randCompare(rate: number | undefined | null, radix?: number, seed?: number) {
    if (rate && rate > 0) {
      if (radix === undefined || radix < 1) radix = 1000;
      if (rate <= 1) rate = Math.floor(rate * radix);
      if (rate >= radix) return true;
      return this.randInt(radix, seed) < rate;
    }
    return false;
  }
}

// Bản port table.sort của Lua 5.3 (auxsort, chốt giữa khi n < 100): thứ tự các phần tử bằng nhau phụ thuộc thuật toán.
export function luaSort<T>(a: T[], less: (l: T, r: T) => boolean) {
  const swap = (i: number, j: number) => { const t = a[i]; a[i] = a[j]; a[j] = t; };
  const partition = (lo: number, up: number) => {
    let i = lo, j = up - 1;
    const pivot = a[up - 1];
    for (;;) {
      while (less(a[++i], pivot)) if (i === up - 1) throw new Error("invalid order function for sorting");
      while (less(pivot, a[--j])) if (j < i) throw new Error("invalid order function for sorting");
      if (j < i) { swap(up - 1, i); return i; }
      swap(i, j);
    }
  };
  const aux = (lo: number, up: number) => {
    while (lo < up) {
      if (less(a[up], a[lo])) swap(lo, up);
      if (up - lo === 1) break;
      let p = Math.floor((lo + up) / 2);
      if (less(a[p], a[lo])) swap(p, lo);
      else if (less(a[up], a[p])) swap(p, up);
      if (up - lo === 2) break;
      swap(p, up - 1);
      p = partition(lo, up);
      if (p - lo < up - p) { aux(lo, p - 1); lo = p + 1; }
      else { aux(p + 1, up); up = p - 1; }
    }
  };
  aux(0, a.length - 1);
  return a;
}
