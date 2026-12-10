import type { Profile, Stat } from "../../data";

export type Stats = Readonly<Record<Stat, number>>;
export type Factors = Partial<Record<Stat, number>>;
export const statKeys: readonly Stat[] = ["hp","dam","crit","def","arm","speed"];

export type Modifier = {
  rule:string; source:string; target:string; key:string;
  stat:Stat|"damage"|"reduction"|"typeReduction"|"typeDamage"|"typeBonus"|"critChance"|"critFactor"|"critResist"|"tenacity"|"critEvasion"|"healing"|"power"|"accuracy"|"evasion"|`element:${string}`;
  operation:"initialFraction"|"add"|"factor"; amount:number;
  scope:string; trigger:string; basis:"initial"|"current"|"none";
  group?:"field-offense"|"field-defense"; order?:number;
  snapshot?:{actor:string; stat:Stat; value:number; ratio:number};
  duration:number|null; expires:number|null; protected:boolean; status:"confirmed"|"interpretation"|"assumption";
};
export type LedgerEvent = Modifier & {event:"apply"|"refresh"|"expire"|"dispel"|"blocked"|"duplicate"; turn:number;stackKey:string;before:number;after:number};
type Draft = Omit<Modifier,"target"|"expires"|"duration"> & {duration?:number; once?:boolean};

export function initialBattleStats(base:Profile["stats"], scale:Factors={}, breakthrough:Factors={}):Stats {
  const stats = {} as Record<Stat,number>;
  for (const stat of statKeys) {
    const value=base[stat], unit=scale[stat]??1, power=breakthrough[stat]??1;
    if (value===null||value<=0||unit<=0||power<=0||!Number.isFinite(value*unit*power)) {
      throw new Error(`Chỉ số khởi tạo không hợp lệ · ${stat}`);
    }
    stats[stat]=value*unit*power;
  }
  return Object.freeze(stats);
}

export class BattleStats {
  readonly initial:Stats;
  readonly scale:Readonly<Factors>;
  private entries=new Map<string,Modifier>();
  private used=new Set<string>();
  private cached?:Stats;
  private order=0;
  private activeCache?:Modifier[];
  turn=0;
  /** Tăng mỗi khi modifier Speed được đặt hoặc gỡ: game gọi Pet:setTime ở mỗi lần đổi Speed. */
  speedVersion=0;
  locked=false;
  immuneDecrease=false;
  holyBody=false;
  immuneCritDecrease=false;
  immuneDamDecrease=false;

  readonly target:string;
  private record?: (event:LedgerEvent)=>void;
  constructor(target:string, stats:Stats, scale:Factors={}, record?:(event:LedgerEvent)=>void) {
    this.target=target;
    this.record=record;
    this.initial=Object.freeze({...stats});
    this.scale=Object.freeze({...scale});
  }
  get current():Stats {
    if (this.cached) return this.cached;
    const result={...this.initial};
    for (const m of this.activeModifiers()) {
      if (!statKeys.includes(m.stat as Stat)) continue;
      const key=m.stat as Stat;
      result[key]+=m.operation==="initialFraction"?this.initial[key]*m.amount:m.amount;
    }
    for (const stat of statKeys) result[stat]=Math.max(stat==="hp"?(this.scale.hp??1):0,result[stat]);
    return this.cached=Object.freeze(result);
  }
  normalized(stat:Stat) { return this.current[stat]/(this.scale[stat]??1); }
  activeModifiers() {
    if (this.activeCache) return this.activeCache;
    const selected=new Map<string,Modifier>();
    for (const modifier of this.entries.values()) {
      if (!modifier.group) continue;
      const key=modifier.group==="field-defense"?modifier.group+":"+modifier.stat:modifier.group;
      if ((selected.get(key)?.order??-1)<(modifier.order??0)) selected.set(key,modifier);
    }
    const winners=new Set(selected.values());
    return this.activeCache=[...this.entries.values()].filter(m=>!m.group||winners.has(m));
  }
  private invalidate() {this.cached=undefined;this.activeCache=undefined;}
  private measure(stat:Modifier["stat"]) {
    return statKeys.includes(stat as Stat)?this.normalized(stat as Stat):this.sum(stat);
  }
  apply(draft:Draft) {
    const {duration,once,...fields}=draft;
    if (!Number.isFinite(fields.amount)||duration!==undefined&&!(duration>=0)) {
      throw new RangeError("Modifier không hợp lệ.");
    }
    const key=`${fields.source}:${fields.key}:${fields.stat}`;
    const previous=this.entries.get(key);
    const expires=duration!==undefined&&Number.isFinite(duration)?this.turn+duration+1:null;
    const m:Modifier={...fields,order:fields.group?this.order++:undefined,target:this.target,duration:expires===null?null:duration!,expires};
    const before=this.record?this.measure(m.stat):0;
    if (once&&this.used.has(key)) {this.log(m,"duplicate",key,before);return false;}
    const immuneAttribute=(this.immuneDecrease||this.holyBody&&fields.stat!=="hp")&&statKeys.includes(fields.stat as Stat);
    if (fields.amount<0&&(immuneAttribute||
        this.immuneCritDecrease&&fields.stat==="crit"||this.immuneDamDecrease&&fields.stat==="dam")) {
      this.log(m,"blocked",key,before);return false;
    }
    if (this.locked&&["dam","crit","def","arm"].includes(fields.stat)&&fields.amount>Math.max(0,previous?.amount??0)) {
      this.log(m,"blocked",key,before);return false;
    }
    this.entries.set(key,m);
    if (m.stat==="speed") this.speedVersion++;
    if (once) this.used.add(key);
    this.invalidate();
    this.log(m,previous?"refresh":"apply",key,before);
    return true;
  }
  snapshot(draft:Omit<Draft,"operation"|"basis"|"amount"> & {stat:Stat}, source:BattleStats, from:Stat, ratio:number) {
    const value=source.normalized(from);
    return this.apply({...draft,operation:"add",basis:"current",amount:value*ratio*(this.scale[draft.stat]??1),
      snapshot:{actor:source.target,stat:from,value,ratio}});

  }
  factors(stat:Modifier["stat"]) {
    let factor=1;
    for (const m of this.activeModifiers()) if (m.stat===stat) factor*=Math.max(0,1+m.amount);
    return factor;
  }
  sum(stat:Modifier["stat"]) {
    let total=0;
    for (const m of this.activeModifiers()) if (m.stat===stat) total+=m.amount;
    return total;
  }
  has(key:string) {return [...this.entries.values()].some(m=>m.key===key);}
  expire() {this.remove(m=>m.expires!==null&&m.expires<=this.turn,"expire");}
  remove(matches:(m:Modifier)=>boolean, event:"expire"|"dispel"="dispel") {
    for (const [key,m] of this.entries) {
      if (!matches(m)) continue;
      const before=this.record?this.measure(m.stat):0;
      this.entries.delete(key);
      if (m.stat==="speed") this.speedVersion++;
      this.invalidate();
      this.log(m,event,key,before);
    }
  }
  private log(modifier:Modifier,event:LedgerEvent["event"],stackKey:string,before:number) {
    this.record?.({...modifier,event,turn:this.turn,stackKey,before,after:this.measure(modifier.stat)});
  }
}
