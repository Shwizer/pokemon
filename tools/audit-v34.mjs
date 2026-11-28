import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root=fileURLToPath(new URL("../",import.meta.url));
const checkpoint=join(root,"tests/fixtures/Combat_Engine_v3_4_Diagnostic.zip");
const digest=createHash("sha256").update(readFileSync(checkpoint)).digest("hex");
assert.equal(digest,"851f4997614bfba82e837b63dff5313693bbbbacea7573673621fa2db9fef91b");
const out=resolve(process.argv[2]??join(root,"reports/combat-v3.5/audit-v3.4"));
const temp=mkdtempSync(join(tmpdir(),"pokeland-v34-audit-"));
const parseRow=line=>line.split(",").map(cell=>cell.replace(/^"|"$/g,""));
try {
  execFileSync("unzip",["-q",checkpoint,"-d",temp]);
  const baselinePath=join(temp,"reports/combat-v3.4/smoke/games.csv");
  execFileSync(process.execPath,[join(temp,"tools/unified-diagnostic.mjs"),"--diagnostic","--out",join(temp,"fresh")]);
  assert.deepEqual(readFileSync(join(temp,"fresh/games.csv")),readFileSync(baselinePath),"v3.4 không tái lập đúng CSV.");
  const importLegacy=path=>import(pathToFileURL(join(temp,path)));
  const legacy="apps/web/app/research/unified/";
  const [{Battle},{BattleStats},{Unit},{damage},{coefficient,defaults},{teamIds},{effectiveness}]=await Promise.all([
    importLegacy(legacy+"battle.ts"),importLegacy(legacy+"stats.ts"),importLegacy(legacy+"unit.ts"),
    importLegacy(legacy+"damage.ts"),importLegacy(legacy+"config.ts"),importLegacy(legacy+"opening.ts"),
    importLegacy("apps/web/app/research/type-chart.ts"),
  ]);
  const catalog=JSON.parse(readFileSync(join(temp,"apps/web/public/catalog/2.0.json"),"utf8"));
  const byId=new Map(catalog.profiles.map(p=>[p.id,p]));
  const [header,...lines]=readFileSync(baselinePath,"utf8").trimEnd().split("\n");
  const fields=header.split(",");
  const rows=lines.map(line=>Object.fromEntries(parseRow(line).map((value,i)=>[fields[i],value])));
  const wipeTraces=[], shorts=[];
  const originalStatsLog=BattleStats.prototype.log;
  const originalGain=Unit.prototype.gain;
  const originalSnapshot=BattleStats.prototype.snapshot;

  for (const row of rows) {
    const input={left:row.left,right:row.right,seed:Number(row.seed),ai0:row.ai0,ai1:row.ai1};
    const trace=row.firstWipe==="1";
    const members=id=>teamIds[id].map(key=>byId.get(key));
    const matchup=[members(row.left),members(row.right)];
    const options={seed:input.seed,policies:[row.ai0,row.ai1],trace:row.short==="1"};
    const timeline=[], multiplierByTarget=new Map();
    let active, seq=0, currentSnapshot, throughGain=false;
    const push=(event,details)=>timeline.push({eventId:++seq,event,action:active?.actions??0,time:active?.time??0,...details});
    const snapshot=u=>({...active.state(u),guard:u.guard,revive:u.revive,reflect:u.reflect,
      shieldProtected:u.shield?.protected??false,statuses:[...u.statuses.keys()],activeModifiers:[...u.stats.entries.values()]});
    const restore=()=>{
      Unit.prototype.gain=originalGain;
      BattleStats.prototype.log=originalStatsLog;
      BattleStats.prototype.snapshot=originalSnapshot;
    };
    if (trace) {
      Unit.prototype.gain=function(amount) {
        const before=this.rage;
        throughGain=true;
        try {return originalGain.call(this,amount);} finally {
          throughGain=false;
          push("rage",{target:this.key,before,after:this.rage,requested:amount,reason:active?"gain":"opening"});
        }
      };
      BattleStats.prototype.snapshot=function(draft,source,stat,ratio) {
        currentSnapshot={actor:source.target,stat,value:source.normalized(stat),ratio};
        try {return originalSnapshot.call(this,draft,source,stat,ratio);} finally {currentSnapshot=undefined;}
      };
      BattleStats.prototype.log=function(modifier,event) {
        const result=originalStatsLog.call(this,modifier,event);
        push("modifier",{...modifier,operationEvent:event,actor:modifier.source,turn:this.turn,
          stackKey:[modifier.source,modifier.key,modifier.stat].join(":"),
          snapshot:currentSnapshot??(modifier.basis==="initial"?
            {actor:this.target,stat:modifier.stat,value:this.initial[modifier.stat]/(this.scale[modifier.stat]??1),ratio:modifier.amount}:null)});
        return result;
      };
    }
    let result;
    try {
      active=new Battle(matchup,options);
      if (trace) {
        timeline.unshift({event:"initialization",action:0,time:0,units:active.units.map(u=>({
          key:u.key,initial:u.stats.initial,hp:u.stats.initial.hp,rage:0}))});
        for (const unit of active.units) {
          let rage=unit.rage;
          Object.defineProperty(unit,"rage",{enumerable:true,get:()=>rage,set:value=>{
            if (!throughGain&&rage!==value) push("rage-assignment",{target:unit.key,before:rage,after:value});
            rage=value;
          }});
        }
        push("setup",{units:active.units.map(snapshot),resonance:active.resonance});
        const originalLog=active.log;
        active.log=function(event,details) {
          originalLog.call(this,event,details);
          push(event,details);
        };
        const originalContext=active.componentContext;
        active.componentContext=function(source,target,skill,...rest) {
          const context=originalContext.call(this,source,target,skill,...rest);
          multiplierByTarget.set(target.key,context.multiplier);
          return context;
        };
        const originalCast=active.cast;
        active.cast=function(source,skill,target) {
          if (skill.ult) {
            const payer=this.mesprit(source);
            push("ultimate-eligibility",{actor:source.key,skill:skill.id,rage:source.rage,
              payer:payer?.key??null,payerState:payer?snapshot(payer):null,available:this.available(source).includes(skill),
              locked:source.has("ult-lock")||source.has("skill-lock:"+skill.id),reason:source.rage<100?"AR8:hp-substitution":"full-rage"});
          }
          const before=source.rage;
          const record=originalCast.call(this,source,skill,target);
          if (skill.ult&&before===0) {
            // Old cast assigns 0 directly, so zero-to-zero is recorded as a decision at the cast event.
            assert.ok(timeline.some(e=>e.event==="cast"&&e.skill===skill.id&&e.state.rage===0));
          }
          return record;
        };
        const originalHit=active.hit;
        active.hit=function(source,target,incoming,part,skill,direct) {
          const pre=snapshot(target);
          if (skill?.id==="arceus-5") {
            const resonance=this.resonance[source.side];
            const mult=multiplierByTarget.get(target.key);
            const base=damage(this.config,source,target,part,resonance,mult,1);
            const critical=incoming/base;
            const noCriticalOrMark=damage(this.config,source,target,part,resonance,1,1);
            const expectedCritical=(skill.crit??2.5)*source.stats.factors("critFactor");
            assert.ok(Math.abs(critical-1)<1e-10||Math.abs(critical-expectedCritical)<1e-10);
            const baseType=effectiveness(part.element,target.types);
            const typeReduction=target.stats.factors("typeReduction");
            const typeBoost=source.stats.factors("typeDamage")*(1+source.stats.sum("typeBonus"));
            const normalMitigation=target.stats.factors("reduction");
            const attack=source.stats.normalized(part.attack);
            const effectivePower=part.power*(1+source.stats.sum("power"));
            const elementMitigation=target.stats.factors("element:"+part.element);
            const type=baseType>1?1+(baseType-1)*typeReduction*typeBoost:baseType;
            const resonanceFactor=target.resonant?1:1+.5*resonance;
            const k=coefficient(this.config.f0,this.config.r);
            const offense=source.stats.factors("damage");
            const vulnerability=target.has("vulnerability")?1.5:1;
            assert.ok(Math.abs(incoming-k*effectivePower/100*attack*type*offense*vulnerability*normalMitigation*
              elementMitigation*resonanceFactor*critical*mult)<1e-8);
            push("damage-calculation",{actor:source.key,target:target.key,skill:skill.id,component:part.attack,
              element:part.element,accuracy:{applied:false,reason:"v3.4 has no accuracy/evasion check"},
              attack,defenseStat:part.attack==="dam"?"def":"arm",currentDefense:target.stats.normalized(part.attack==="dam"?"def":"arm"),
              effectiveDefense:0,defenseFactor:1,piercing:true,power:part.power,effectivePower,stab:1,k,f0:this.config.f0,baseType,type,
              typeReduction,typeBoost,normalMitigation,elementMitigation,resonanceSources:resonance,resonanceFactor,
              offense,vulnerability,critical,markMultiplier:mult,incoming,noCriticalOrMark,sourceState:snapshot(source),targetState:pre});
          } else push("secondary-calculation",{actor:source.key,target:target.key,component:part.kind,incoming,targetState:pre});
          const result=originalHit.call(this,source,target,incoming,part,skill,direct);
          push("resolution",{actor:source.key,target:target.key,skill:skill?.id??null,before:pre,
            after:snapshot(target),cause:result.ko?(skill?.id??part.kind):null,...result});
          return result;
        };
      }
      result=active.run();
    } finally { restore(); }
    assert.equal(result.actions,Number(row.actions));
    assert.equal(result.winner,row.winner);
    assert.equal(Number(result.timeout),Number(row.timeout));
    assert.equal(Number(result.firstWipe),Number(row.firstWipe));
    if (row.short==="1") {
      const finish=result.casts.findLast(c=>c.targets.some(t=>t.ko));
      shorts.push({input,actions:result.actions,winner:result.winner,firstWipe:result.firstWipe,
        schedule:result.events.filter(e=>e.event==="scheduled").map(e=>[e.action,e.actor,e.extra]),finishingSkill:finish?.skill??null,
        lastCast:result.casts.at(-1)??null,castSequence:result.casts.map(c=>[c.action,c.side,c.actor,c.skill])});
    }
    if (!trace) continue;
    assert.equal(result.actions,1);
    assert.equal(result.casts.length,1);
    assert.equal(result.casts[0].skill,"arceus-5");
    push("battle-end",{winner:result.winner,firstWipe:result.firstWipe,units:active.units.map(snapshot)});
    timeline.forEach((event,index)=>{event.eventId=index+1;});
    const unmarked=timeline.filter(e=>e.event==="damage-calculation");
    assert.equal(new Set(unmarked.map(e=>e.target)).size,3);
    const paired=unmarked.filter((entry,i,all)=>all.findIndex(hit=>entry.target===hit.target)===i);
    const equivalentAtMostTwo=paired.every(e=>e.noCriticalOrMark*2>=e.targetState.hp+e.targetState.shield);
    wipeTraces.push({input,version:"3.4.0-diagnostic",config:defaults,winner:result.winner,actions:result.actions,
      allTargetsExceedHpPlusShieldInTwoUnmarkedNonCriticalHits:equivalentAtMostTwo,
      cast:result.casts[0],timeline});
  }
  assert.equal(rows.length,270);
  assert.equal(shorts.length,120);
  assert.equal(wipeTraces.length,24);
  mkdirSync(out,{recursive:true});
  writeFileSync(join(out,"first-action-wipes.ndjson"),wipeTraces.map(row=>JSON.stringify(row)).join("\n")+"\n");
  writeFileSync(join(out,"short-games.ndjson"),shorts.map(row=>JSON.stringify(row)).join("\n")+"\n");
  writeFileSync(join(out,"summary.json"),JSON.stringify({digest,games:rows.length,short:shorts.length,wipes:wipeTraces.length,
    equivalentAtMostTwo:wipeTraces.filter(g=>g.allTargetsExceedHpPlusShieldInTwoUnmarkedNonCriticalHits).length},null,2)+"\n");
  console.log(`v3.4: ${rows.length} trận khớp, ${shorts.length} trận ngắn, ${wipeTraces.length} trace first-wipe.`);
} finally {
  rmSync(temp,{force:true,recursive:true});
}
