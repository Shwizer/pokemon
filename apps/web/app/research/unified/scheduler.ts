export const GAUGE_THRESHOLD=10_000;
type Actor = {gauge:number;stats:{normalized:(stat:"speed")=>number}};
export function schedule<T extends Actor>(alive:T[], random:()=>number, tie:"seeded"|"fixed"="seeded") {
  const waiting=alive.map(actor=>{
    const speed=actor.stats.normalized("speed");
    return speed>0 ? Math.max(0,GAUGE_THRESHOLD-actor.gauge)/speed : Infinity;
  });
  const elapsed=Math.min(...waiting);
  if (!Number.isFinite(elapsed)) return;
  const tied=alive.filter((_,i)=>Math.abs(waiting[i]-elapsed)<1e-9);
  for (const actor of alive) actor.gauge+=elapsed*actor.stats.normalized("speed");
  const actor=tied[tie==="fixed"||tied.length===1 ? 0:Math.floor(random()*tied.length)];
  actor.gauge=Math.max(0,actor.gauge-GAUGE_THRESHOLD);
  return {actor,elapsed};
}
