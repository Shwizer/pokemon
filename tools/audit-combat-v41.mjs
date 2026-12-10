import { writeFileSync, readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { gzipSync } from "node:zlib";
import { Battle } from "../apps/web/app/research/unified/battle.ts";
import { experimentalTeams } from "../apps/web/app/research/unified/experimental.ts";
import * as legacyConfig from "../apps/web/app/research/unified/config.ts";

// Lưu trữ: kiểm toán này đo công thức nghiên cứu F₀/K của engine ≤ v4.1. Engine game-2024-09-14 đã thay công thức đó,
// nên công cụ chỉ chạy đúng tại commit cfb9d11 (trước khi thay engine). Mã được giữ nguyên để đối chiếu.
throw new Error("audit-combat-v41.mjs là kiểm toán lưu trữ của công thức F₀/K (engine ≤ v4.1). Chạy tại commit cfb9d11: git worktree add ../pokemon-v41 cfb9d11 && cd ../pokemon-v41 && node tools/audit-combat-v41.mjs --check");
const {configuration,damageCoefficient,regularDamage}=legacyConfig;

const {values}=parseArgs({options:{check:{type:"boolean"}}});
const catalog=JSON.parse(readFileSync(new URL("../apps/web/public/catalog/2.0.json",import.meta.url)));
const teams=experimentalTeams(catalog.profiles);
const names=Object.keys(teams);
const policies=["tactical","aggressive","random"];
const seeds=Array.from({length:32},(_,i)=>i);
const legacyProfiles=["reference-v40","resist-multiply","galar-copy-smashing","defense-200","coefficient-060","g10-source"];
const profileCases=[
  ...legacyProfiles.map(profile=>({id:profile,profile})),
  {id:"reference-v41",profile:"reference-v41"},
  {id:"v41-contextual",profile:"reference-v41",teamPolicy:"contextual"},
  {id:"v41-smashing",profile:"reference-v41",config:{copySmashing:true}},
  {id:"v41-smashing-on-zacian",profile:"reference-v41",config:{copySmashing:true,smashingRefresh:"zacian"}},
  {id:"v41-dusk-end",profile:"reference-v41",config:{thresholdTiming:"after-cast"}},
  {id:"v41-resist-mult",profile:"reference-v41",config:{critResistMode:"multiply"}},
  {id:"v41-resonant-additive",profile:"reference-v41",config:{resonantPenalty:"additive"}},
  {id:"v41-relative-overclock",profile:"reference-v41",config:{overclockChanceMode:"base-relative"}},
];
const add=(counts,key,value=1)=>{counts[key]=(counts[key]??0)+value;};
function audit(subject,test,seedList,opponentList,trace=false) {
  const result={games:0,wins:0,draws:0,short:0,wipes:0,firstAttack:0,noCast:0,noAttacks:0,
    firstOpponentBeforeAll:0,actions:0,timeout:0,casts:{},damage:{},lossesBySkill:{},kOsAgainst:{},
    wipeCauses:{},byOpponent:{},byPolicy:{},dusk:0,dawn:0,criticalHitsAgainst:0,normalComponentsAgainst:0,healthAtFirstCast:{}};
  for (const opponent of opponentList) for (const own of policies) for (const foe of policies) for (const seed of seedList) for (const s of [0,1]) {
    const policy=test.teamPolicy??own;
    const options={profile:test.profile,config:test.config,seed,collectOpening:true,trace,
      policies:s===0?[policy,foe]:[foe,policy]};
    const battle=new Battle(s===0?[teams[subject],teams[opponent]]:[teams[opponent],teams[subject]],options);
    const game=battle.run();
    const ownSide=s===0?"left":"right";
    const win=Number(game.winner===ownSide);
    const slice=result.byOpponent[opponent]??(result.byOpponent[opponent]={games:0,wins:0,firstAttack:0,noCast:0});
    const tactic=result.byPolicy[policy]??(result.byPolicy[policy]={games:0,wins:0});
    result.games++;slice.games++; tactic.games++;
    result.wins+=win;slice.wins+=win;tactic.wins+=win;
    result.draws+=Number(game.winner==="draw");
    result.short+=Number(game.actions<=3);
    result.wipes+=Number(game.firstWipe);
    result.actions+=game.actions;
    result.timeout+=Number(game.timeout);
    const attacker=game.casts.find(cast=>cast.offensive);
    const ownCasts=game.casts.filter(cast=>cast.side===s);
    if (attacker?.side===s) {result.firstAttack++;slice.firstAttack++;}
    if (!ownCasts.length) {result.noCast++;slice.noCast++;}
    if (!ownCasts.some(cast=>cast.offensive)) result.noAttacks++;
    if (battle.openingActors[0]?.side!==s) result.firstOpponentBeforeAll++;
    if (game.firstWipe&&attacker) add(result.wipeCauses,attacker.skill);
    for (const cast of game.casts) for (const target of cast.targets) {
      const loss=target.components.reduce((sum,c)=>sum+c.loss,0);
      if (cast.side!==s) {
        add(result.lossesBySkill,cast.skill,loss);
        if (target.ko) add(result.kOsAgainst,cast.skill);
      }
      if (cast.side===s) add(result.damage,cast.skill,loss);
    }
    for (const cast of ownCasts) add(result.casts,cast.skill);
    if (trace) for (const e of game.events) {
      if (e.event==="dusk"&&String(e.actor).startsWith(s+":")) result.dusk++;
      if (e.event==="status"&&e.key==="dawn"&&String(e.source).startsWith(s+":")) result.dawn++;
      if (e.event==="damage-calculation"&&e.component==="normal"&&String(e.target).startsWith(s+":")) {
        result.normalComponentsAgainst++;
        result.criticalHitsAgainst+=Number(e.critical>1);
      }
      if (e.event==="scheduled"&&e.state.turn===1&&String(e.actor).startsWith(s+":")) {
        add(result.healthAtFirstCast,String(e.actor).split(":").at(-1),e.state.hp/e.state.maxHp);
      }
    }
  }
  if (!trace) for (const field of ["dusk","dawn","criticalHitsAgainst","normalComponentsAgainst","healthAtFirstCast"]) result[field]=null;
  return result;
}
const focus=Object.fromEntries(profileCases.map(test=>[test.id,audit("necrozma",test,seeds,names.filter(s=>s!=="necrozma"),
  ["reference-v40","reference-v41","v41-dusk-end","v41-resist-mult"].includes(test.id))]));
const galar=Object.fromEntries(profileCases.filter(row=>["reference-v40","galar-copy-smashing","reference-v41","v41-smashing","v41-smashing-on-zacian"].includes(row.id))
  .map(test=>[test.id,audit("galar",test,seeds,names.filter(s=>s!=="galar"))]));
const controls=[
  {label:"reference",config:{}},{label:"defense-only",config:{f0:200,damageK:7/15}},
  {label:"k-only",config:{damageK:.6}},{label:"G10",config:{f0:200,damageK:.6}},
  {label:"r-only",config:{r:.2}},{label:"suggested-low",config:{f0:200,damageK:.4}},
];
const damageGrid=controls.map(({label,config})=>{
  const c=configuration(config), k=damageCoefficient(c);
  return {label,f0:c.f0,r:c.r,k,damage:[0,100,200,400].map(defense=>regularDamage(k,100,200,c.f0,defense))};
});
const traces=[];
for (const [left,right] of [["galar","necrozma"],["paldea","necrozma"],["arceus","necrozma"],["galar","paldea"],["necrozma","zygarde"]]) {
  for (const test of [{profile:"reference-v40"},{profile:"reference-v41"},{profile:"reference-v41",config:{copySmashing:true,smashingRefresh:"zacian"}}]) {
    const input={left,right,seed:0,policies:["tactical","tactical"],...test};
    const battle=new Battle([teams[left],teams[right]],{...input,trace:true});
    const {winner,actions,firstWipe,events,ledger}=battle.run();
    traces.push({input,winner,actions,firstWipe,
      setup:events.find(e=>e.event==="setup"),scheduled:events.filter(e=>e.event==="scheduled").slice(0,6),
      events:events.filter(e=>e.action<=6&&["ai-decision","damage-calculation","ko","dusk","rage-substitution","status"].includes(e.event)),
      ledger:ledger.filter(e=>e.action<=6&&["N2","N9","N10","N11","GA2"].includes(e.rule))});
  }
}
const body=JSON.stringify({seeds,policies,focus,galar,damageGrid},null,2)+"\n";
const rows=traces.map(row=>JSON.stringify(row)).join("\n")+"\n";
for (const [file,data] of [
  ["focus-audit.json",Buffer.from(body)],["focus-traces.ndjson.gz",gzipSync(rows,{level:9})],
]) {
  const output=new URL("../reports/combat-v4.1/"+file,import.meta.url);
  if (values.check) {
    if (!readFileSync(output).equals(data)) throw new Error(`Focused audit differs: ${file}`);
  } else writeFileSync(output,data);
}
console.table(Object.entries(focus).map(([id,r])=>({id,win:r.wins,games:r.games,noCast:r.noCast,wipes:r.wipes,dusk:r.dusk,dawn:r.dawn})));
