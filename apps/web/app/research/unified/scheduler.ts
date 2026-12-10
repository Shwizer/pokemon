import { gameRules } from "./research-model.ts";
/** Game: Max_AP=100000; AP tăng theo Speed, đến Max_AP thì hành động và preAction đặt AP về 0 (không giữ phần dư). */
export const GAUGE_THRESHOLD=gameRules.maxAp;
type Actor = {gauge:number;side?:0|1;stats:{normalized:(stat:"speed")=>number}};
export function schedule<T extends Actor>(alive:T[], random:()=>number, tie:"seeded"|"fixed"="seeded", openingSide?:0|1) {
  const waiting=alive.map(actor=>{
    const speed=actor.stats.normalized("speed");
    return speed>0 ? Math.max(0,GAUGE_THRESHOLD-actor.gauge)/speed : Infinity;
  });
  const elapsed=Math.min(...waiting);
  if (!Number.isFinite(elapsed)) return;
  let tied=alive.filter((_,i)=>Math.abs(waiting[i]-elapsed)<1e-9);
  const openingTie=openingSide!==undefined&&tied.length>1&&tied.some(actor=>actor.side===openingSide)
    &&tied.some(actor=>actor.side===(1-openingSide))
    &&tied.every(actor=>actor.stats.normalized("speed")===tied[0].stats.normalized("speed"));
  if (openingTie) tied=tied.filter(actor=>actor.side===openingSide);
  for (const actor of alive) actor.gauge+=elapsed*actor.stats.normalized("speed");
  const actor=tied[tie==="fixed"||tied.length===1 ? 0:Math.floor(random()*tied.length)];
  actor.gauge=0;
  return {actor,elapsed,openingTie};
}
