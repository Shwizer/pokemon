// Dữ liệu số của game cho lõi trận: kỹ năng, hiệu ứng, buff, bullet, AI, bảng khắc hệ.
// Hàm theo cấp kỹ năng trong cấu hình game được xuất sẵn ở cấp 50; `lv1` giữ giá trị ở cấp 1 khi khác (kỹ năng phụ thêm bằng AdSkill tung ở cấp 1).
export type Row = Record<string, number | number[] | undefined>;
export type GameKit = {
  pets: Record<string, Row & { skills?: number[] }>;
  skills: Record<string, Row>;
  effects: Record<string, Row>;
  buffs: Record<string, Row>;
  traps: Record<string, Row>;
  bullets: Record<string, Row>;
  ai: Record<string, Row>;
  aiLists: Record<string, number[]>;
  effectGroups: Record<string, number[]>;
  lv1?: Record<string, number>;
  // Bảng khắc hệ theo hệ chiêu (1..43, mảng bắt đầu từ hệ 1), mỗi dòng theo hệ mục tiêu 1..22.
  elementReinforce: number[][] | Record<string, number[]>;
};

// Cấu hình đã chuẩn hoá: các trường số giữ nguyên tên game; `_lv1` là giá trị cấp 1 của các trường phụ thuộc cấp.
// Lõi trận gắn thêm id/type/option/funcValue vào đây giống game (bảng cấu hình dùng chung, gán một lần).
export type Cfg = {
  [key: string]: any;
  _lv1: Record<string, number>;
};

// Bộ dữ liệu lưu trong repo ở dạng cột (data/game/2024-09-14/battle-kit.json): mỗi bảng {columns, rows: {id: [giá trị]}},
// null là trường không có trong cấu hình game (khác 0: game phân biệt nil và 0, ví dụ hệ số bạo kích EffectParameter5).
type Columnar = { columns: string[]; rows: Record<string, (number | number[] | null)[]> };
export type CompactKit = { schema: string; [table: string]: unknown };
const TABLES = ["pets", "skills", "effects", "buffs", "traps", "bullets", "ai"] as const;
export function expandKit(raw: GameKit | CompactKit): GameKit {
  if (!("schema" in raw)) return raw as GameKit;
  const out: Record<string, unknown> = { ...raw };
  for (const name of TABLES) {
    const t = raw[name] as Columnar | undefined;
    const rows: Record<string, Row> = {};
    if (t) for (const [id, values] of Object.entries(t.rows)) {
      const row: Row = {};
      t.columns.forEach((c, i) => { const v = values[i]; if (v !== null && v !== undefined) row[c] = v; });
      rows[id] = row;
    }
    out[name] = rows;
  }
  return out as unknown as GameKit;
}
export function compactKit(kit: GameKit, meta: Record<string, unknown>): CompactKit {
  const out: CompactKit = { schema: "game-battle-kit/1", ...meta };
  for (const name of TABLES) {
    const table = kit[name] as Record<string, Row>;
    const columns = [...new Set(Object.values(table).flatMap(r => Object.keys(r)))].sort();
    const rows: Columnar["rows"] = {};
    for (const id of Object.keys(table).sort((a, b) => Number(a) - Number(b))) rows[id] = columns.map(c => table[id][c] ?? null);
    out[name] = { columns, rows };
  }
  out.aiLists = kit.aiLists; out.effectGroups = kit.effectGroups; out.lv1 = kit.lv1 ?? {}; out.elementReinforce = kit.elementReinforce;
  return out;
}

export class KitIndex {
  kit: GameKit;
  private effectCache = new Map<number, Cfg>();
  private buffCache = new Map<number, Cfg>();
  private bulletCache = new Map<number, Cfg>();
  private skillCache = new Map<number, Cfg>();
  private aiCache = new Map<number, Cfg[]>();
  private lv1ByKey = new Map<string, Record<string, number>>();
  constructor(kit: GameKit | CompactKit) {
    this.kit = expandKit(kit);
    for (const [where, value] of Object.entries(this.kit.lv1 ?? {})) {
      const m = /^([a-z]+)(\d+)(?:\.0)?\.(\w+)$/.exec(where);
      if (!m) continue;
      const key = m[1] + ":" + Number(m[2]);
      const row = this.lv1ByKey.get(key) ?? {};
      row[m[3]] = value;
      this.lv1ByKey.set(key, row);
    }
  }
  private make(kind: string, id: number, row: Row | undefined): Cfg | undefined {
    if (!row) return undefined;
    return { ...row, _lv1: this.lv1ByKey.get(kind + ":" + id) ?? {} } as Cfg;
  }
  private cached(cache: Map<number, Cfg>, kind: string, table: Record<string, Row>, id: number) {
    if (cache.has(id)) return cache.get(id);
    const cfg = this.make(kind, id, table[String(id)]);
    if (cfg) cache.set(id, cfg);
    return cfg;
  }
  // Thêm hàng cấu hình tổng hợp (pet chỉ có trong repo). Không ghi đè id có sẵn và không sửa bảng của đối tượng kit gốc.
  extend(extra: Partial<GameKit>) {
    const next: GameKit = { ...this.kit };
    for (const name of ["pets", "skills", "effects", "buffs", "traps", "bullets", "ai", "aiLists", "effectGroups"] as const) {
      const rows = extra[name] as Record<string, unknown> | undefined;
      if (!rows) continue;
      const base = this.kit[name] as Record<string, unknown>;
      for (const id of Object.keys(rows)) if (id in base) throw new Error(`Id ${name} ${id} đã có trong bộ dữ liệu game`);
      (next as Record<string, unknown>)[name] = { ...base, ...rows };
    }
    this.kit = next;
    return this;
  }
  // Bản sao có hàng thay thế (được ghi đè id có sẵn) và giá trị cấp 1 thay thế, dùng cho một cấu hình trận (nhánh Đột phá).
  // Không sửa kit gốc hay bộ đệm cấu hình của nó.
  withOverrides(extra: Partial<GameKit>, lv1: Record<string, number> = {}) {
    const next = { ...this.kit, lv1: { ...(this.kit.lv1 ?? {}), ...lv1 } } as GameKit & { schema?: string };
    delete next.schema;
    for (const name of ["pets", "skills", "effects", "buffs", "traps", "bullets", "ai", "aiLists", "effectGroups"] as const) {
      const rows = extra[name] as Record<string, unknown> | undefined;
      if (rows) (next as Record<string, unknown>)[name] = { ...(this.kit[name] as Record<string, unknown>), ...rows };
    }
    return new KitIndex(next);
  }
  effect(id: number) { return this.cached(this.effectCache, "effect", this.kit.effects, id); }
  buff(id: number) { return this.cached(this.buffCache, "buff", this.kit.buffs, id); }
  bullet(id: number) { return this.cached(this.bulletCache, "bullet", this.kit.bullets, id); }
  trap(id: number) { return this.make("trap", id, this.kit.traps[String(id)]); }
  skill(id: number) { return this.cached(this.skillCache, "skill", this.kit.skills, id); }
  effectGroup(id: number) { return this.kit.effectGroups[String(id)]; }
  reinforce(element: number): number[] | undefined {
    const t = this.kit.elementReinforce;
    return Array.isArray(t) ? t[element - 1] : t[String(element)];
  }
  aiList(aiId: number, sort: (list: Cfg[]) => void) {
    if (this.aiCache.has(aiId)) return this.aiCache.get(aiId);
    const ids = this.kit.aiLists[String(aiId)];
    if (!ids) return undefined;
    const list = ids.map(id => ({ ...this.kit.ai[String(id)], id, _lv1: {} }) as Cfg);
    sort(list);
    this.aiCache.set(aiId, list);
    return list;
  }
}

// Trường phụ thuộc cấp: cấp 1 lấy `_lv1` nếu có, còn lại lấy giá trị đã xuất (cấp 50).
export function pv(cfg: Cfg, key: string, level?: number): number {
  if (level === 1 && cfg._lv1[key] !== undefined) return cfg._lv1[key];
  return cfg[key] as number;
}
