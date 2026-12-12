"use client";

import { displayPokemonName, displayCombatText } from "./display-terms";
import { FormEvent, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Play, X } from "lucide-react";
import { Catalog, equipmentSourceUrl, Job, number, RunRequest, SimulationSummary } from "./data";
import { getJob, listJobs, saveJob } from "./storage";
import { BASE_STATS, BREAKTHROUGH_MAX, ENGINE_VERSION, UNIT, GAME_CORE_VERSION, battleStats, gameBranchSlots, gameCoreNotes, gameEligibility, prepareRun, simulateInBrowser } from "./research/client";
import { Heading, Picker } from "./catalog-views";
import { traceSources } from "./research/unified/batch";
import { mechanicProfiles, referenceProfile } from "./research/unified/profiles";
import { teamIds } from "./research/unified/opening";
import { variantChoices } from "./research/unified/skills";
import { GearFields } from "./gear-fields";
import { artifactTechniques, type ArtifactTechnique, type GearBySlot } from "./research/unified/equipment";

import { eligibleProfiles, LIVE_LIMITS, LIVE_PROFILE } from "./research/unified/live-model";

export function Simulator({data,navigate,onComplete}:{data:Catalog;navigate:(path:string)=>void;onComplete:()=>void}) {
  const [left,setLeft]=useState(["miraidon","koraidon","archaludon"]),
    [right,setRight]=useState(["black-kyurem","white-kyurem","unova-kyurem"]);
  const [seed,setSeed]=useState(1000),[openingSide,setOpeningSide]=useState<0|1>(0);
  const [variants,setVariants]=useState<Record<string,string>>({});
  const [gear,setGear]=useState<GearBySlot>({});
  const [engine,setEngine]=useState<"game-core"|"unified">("game-core"),[count,setCount]=useState(100);
  const [breakthrough,setBreakthrough]=useState<Record<string,number>>({});
  const [branches,setBranches]=useState<Record<string,Record<string,string>>>({});
  const [resonance,setResonance]=useState(true);
  const [job,setJob]=useState<Job>(),[error,setError]=useState(""),[sending,setSending]=useState(false);
  const execution=useRef<{cancel:()=>void}|null>(null);
  const running=job?.status==="RUNNING";
  const game=engine==="game-core";
  const eligible=game?data.profiles.filter(p=>!gameEligibility(p)):eligibleProfiles(data.profiles);
  useEffect(()=>()=>{execution.current?.cancel();},[]);
  async function start(e:FormEvent){
    e.preventDefault();setError("");setJob(undefined);setSending(true);
    let current:Job|undefined;
    let completed=0;
    try {
      const actorKeys=[left,right].flatMap((team,side)=>team.map(id=>`${side}:${id}`));
      const selectedVariants=Object.fromEntries(actorKeys.filter(key=>variants[key]!==undefined).map(key=>[key,variants[key]]));
      const selectedGear=Object.fromEntries(actorKeys.filter(key=>gear[key]!==undefined).map(key=>[key,gear[key]]));
      const request:RunRequest=game
        ?{left,right,count,seed,scale:1,strategy:"balanced",mode:"diagnostic",engine:"game-core",
          breakthrough:Object.fromEntries([...new Set([...left,...right])].filter(id=>(breakthrough[id]??1)!==1).map(id=>[id,breakthrough[id]])),
          branches:Object.fromEntries([...new Set([...left,...right])].map(id=>[id,Object.values(branches[id]??{}).filter(Boolean)]).filter(([,list])=>list.length)),
          gear:selectedGear,resonance,...(openingSide?{openingSide}:{})}
        :{left,right,count:1,seed,scale:1,strategy:"balanced",profile:LIVE_PROFILE,
          variants:selectedVariants,gear:selectedGear,openingSide,mode:"diagnostic"};
      const task=prepareRun(data,request);
      const bytes=crypto.getRandomValues(new Uint32Array(4));
      current={id:Array.from(bytes,n=>n.toString(16).padStart(8,"0")).join(""),status:"RUNNING",completed:0,created_at:new Date().toISOString(),request:{...request,engineVersion:game?GAME_CORE_VERSION:ENGINE_VERSION}};
      setJob(current);
      const base=current;
      const runner=simulateInBrowser(task,n=>{completed=n;setJob({...base,completed:n});});
      execution.current=runner;
      const result=await runner.result;
      current={...base,status:"COMPLETED",completed:request.count,result};
      await saveJob(current);
      setJob(current);
      onComplete();
    } catch(e) {
      const failure=e as Error;
      if (current?.status==="RUNNING") {
        current={...current,completed,status:failure.name==="AbortError"?"CANCELLED":"FAILED"};
        setJob(current);
        if(current.status==="CANCELLED")await saveJob(current).catch(()=>{});
      } else if (current?.result) {
        setJob(current);
      }
      if(failure.name!=="AbortError")setError(failure.message);
    } finally {execution.current=null;setSending(false);}
  }
  const submitted=job?.request;
  const work=submitted?submitted.count*(submitted.compareProfile?2:1):0;
  return <><Heading title="Mô phỏng trận đấu" description="Mô hình nghiên cứu có seed, tính toán trên trình duyệt và lưu replay tại thiết bị này."/>
    <form className="panel pad spaced" onSubmit={start}>
      <label className="field">Lõi trận<select value={engine} disabled={running} onChange={e=>setEngine(e.target.value==="unified"?"unified":"game-core")}>
        <option value="game-core">Lõi game {GAME_CORE_VERSION} · AI của game · {data.profiles.filter(p=>!gameEligibility(p)).length} hồ sơ</option>
        <option value="unified">Unified {ENGINE_VERSION} (engine của repo) · AI Chiến thuật</option>
      </select></label>
      <details><summary>Giới hạn của mô phỏng</summary><ul className="readable">{(game?gameCoreNotes:LIVE_LIMITS).map(note=><li key={note}>{note}</li>)}</ul></details>
      <div className="split spaced">{[left,right].map((ids,side)=>{
        const setter=side===0?setLeft:setRight;
        const title=side===0?"Đội A":"Đội B";
        return <div className="team-side" key={side}><h3>{title}</h3>
          <label className="field">Đội mẫu {title}<select value="" onChange={e=>{
            const roster=teamIds[e.target.value as keyof typeof teamIds];
            if (roster) setter([...roster]);
          }}><option value="">Chọn đội mẫu</option>{Object.keys(teamIds).map(team=><option key={team}>{team}</option>)}</select></label>
          {ids.map((id,i)=><div key={i} className="split">
            <Picker label={`Vị trí ${i+1}`} profiles={eligible} value={id} exclude={ids} onChange={value=>setter(ids.map((v,j)=>i===j?value:v))}/>
            {<GearFields profile={id} build={gear[`${side}:${id}`]} disabled={running} onChange={build=>setGear(previous=>{
              const next={...previous};
              const key=`${side}:${id}`;
              if (build) next[key]=build;
              else delete next[key];
              return next;
            })}/>}
            {!game&&variantChoices[id]&&<label className="field">Nhánh Skill 3 vị trí {i+1}<select value={variants[`${side}:${id}`]??variantChoices[id][0]}
              onChange={e=>setVariants({...variants,[`${side}:${id}`]:e.target.value})}>
              {variantChoices[id].map(branch=><option key={branch} value={branch}>{branch.endsWith("-1")?"Revelation Dance":"Glare"}</option>)}
            </select></label>}
          </div>)}</div>;
      })}</div>
      <div className="split spaced">
        <label className="field">Seed<input type="number" min="0" max={2**32-1} required value={seed} onChange={e=>setSeed(Number(e.target.value))}/></label>
        {game&&<label className="field">Số trận (seed, seed+1, …)<input type="number" min="1" max="1000" required value={count} onChange={e=>setCount(Number(e.target.value))}/></label>}
        <label className="field">{game?"Phe công (đi trước khi hòa lượt)":"Ưu tiên khi hòa Speed mở màn"}<select value={openingSide} disabled={running} onChange={e=>setOpeningSide(e.target.value==="1"?1:0)}>
          <option value="0">Đội A</option><option value="1">Đội B</option>
        </select></label>
      </div>
      {game&&<label className="field"><span><input type="checkbox" checked={resonance} disabled={running} onChange={e=>setResonance(e.target.checked)}/> Cộng hưởng (kỹ năng game Resonant Power: mỗi nguồn phe địch làm pet không Cộng hưởng −500‰ Né và Kháng bạo, sát thương nhận × 1,5, nhân dồn)</span></label>}
      {game&&<div className="table-wrap"><table aria-label="Đột phá k">
        <caption>Đột phá k (số nguyên ≥ 1) · chỉ số vào trận chưa buff = round(chỉ số gốc × k × U) · U: HP {String(UNIT.hp).replace(".",",")} · công (DAM, CRIT) {String(UNIT.attack).replace(".",",")} · thủ (DEF, ARM) {String(UNIT.defense).replace(".",",")} · Speed {String(UNIT.speed).replace(".",",")}</caption>
        <thead><tr><th>Pokémon</th><th>Đột phá k</th>{BASE_STATS.map(stat=><th key={stat}>{stat==="speed"?"Speed":stat.toUpperCase()}</th>)}</tr></thead>
        <tbody>{[...new Set([...left,...right])].map(id=>{
          const profile=data.profiles.find(p=>p.id===id);
          if (!profile||gameEligibility(profile)) return null;
          const k=breakthrough[id]??1, stats=battleStats(profile,k);
          return <tr key={id}><th>{displayPokemonName(profile.name)}</th>
            <td><input type="number" min="1" max={BREAKTHROUGH_MAX} step="1" required aria-label={`${profile.name} Đột phá k`} value={k} disabled={running} style={{width:"4.5rem"}}
              onChange={e=>{const value=Math.trunc(Number(e.target.value));setBreakthrough(all=>({...all,[id]:value>=1?Math.min(value,BREAKTHROUGH_MAX):1}));}}/></td>
            {BASE_STATS.map(stat=><td key={stat} style={{whiteSpace:"nowrap"}}>{profile.stats[stat]} × {k} → {number(stats[stat])}</td>)}</tr>;
        })}</tbody></table></div>}
      {game&&(()=>{
        const rows=[...new Set([...left,...right])].map(id=>data.profiles.find(p=>p.id===id)).filter((p):p is NonNullable<typeof p>=>!!p&&!gameEligibility(p)&&gameBranchSlots(p).length>0);
        if (!rows.length) return null;
        const labels=["Đặc tính","Skill 1","Skill 2","Skill 3","Nộ"];
        return <div className="table-wrap"><table aria-label="Nhánh Đột phá">
          <caption>Nhánh Đột phá v1.0 · áp lên kỹ năng game của ô phần khác kỹ năng gốc (uy lực, hệ, hồi chiêu, loại sát thương) và hiệu ứng chữ có trong bảng đối chiếu; phần mô tả còn lại liệt kê trong ghi chú</caption>
          <thead><tr><th>Pokémon</th>{labels.map(l=><th key={l}>{l}</th>)}</tr></thead>
          <tbody>{rows.map(profile=>{const slots=gameBranchSlots(profile);
            return <tr key={profile.id}><th>{displayPokemonName(profile.name)}</th>{labels.map(label=>{const slot=slots.find(s=>s.label===label);
              return <td key={label}>{slot?<select aria-label={`${profile.name} nhánh ${label}`} disabled={running} value={branches[profile.id]?.[label]??""}
                onChange={e=>setBranches(all=>({...all,[profile.id]:{...all[profile.id],[label]:e.target.value}}))}>
                <option value="">Gốc (game)</option>
                {slot.choices.map(b=><option key={b.id} value={b.id}>{b.name}{b.power?` · ${b.power}`:""}{b.type?` · ${b.type}`:""}</option>)}
              </select>:"—"}</td>;})}</tr>;})}</tbody></table></div>;
      })()}
      <div className="actions"><button type="submit" className="primary" disabled={sending||running}><Play size={16}/>{sending?"Đang tính…":"Chạy mô phỏng"}</button>
      <a href="#replay">Replay đã lưu</a>
      {running&&<button type="button" className="secondary" onClick={()=>execution.current?.cancel()}><X size={16}/> Hủy lần chạy</button>}</div>
    </form>
    {error&&<p className="notice spaced" role="alert">{error}</p>}
    {job&&<section className="panel pad spaced" aria-live="polite"><h2>Kết quả mô phỏng</h2><p>{job.status} · {job.completed}/{work} trận</p>
      {running&&<progress max={work} value={job.completed}/>}
      {job.error&&<p className="notice">{job.error}</p>}
      {job.result&&<><div className="stat-grid">
        {[["A thắng",job.result.counts.left],["B thắng",job.result.counts.right],["Hòa",job.result.counts.draw],["Hành động TB",job.result.actionsMean]].map(([label,value])=><div className="stat-card" key={label}><small>{label}</small><strong>{number(Number(value))}</strong></div>)}</div>
        <p className="muted">Khoảng Wilson 95% cho tần suất A thắng · {job.result.leftWinInterval.map(v=>`${number(100*v)}%`).join(" – ")}. Seed {job.request.seed}.</p>
        <div className="table-wrap"><table><thead><tr><th>Thành viên</th><th>Sát thương TB</th><th>Harvest TB</th><th>Nhận TB</th><th>Hành động TB</th></tr></thead>
          <tbody>{Object.entries(job.result.meanTotals).map(([id,s])=><tr key={id}><td>{labelFor(data,id)}</td>{[s.damage,s.harvest,s.received,s.actions].map((value,i)=><td key={i}>{number(value)}</td>)}</tr>)}</tbody></table></div>
        <ul className="readable">{job.result.assumptions.map(a=><li key={a}>{displayCombatText(a)}</li>)}</ul>
        <button className="text-button" onClick={()=>navigate(`replay/${job.id}`)}>Xem replay mẫu <ArrowRight size={16}/></button></>}
    </section>}
  </>;
}
function labelFor(data:Catalog,id:string) {
  const [side,,key]=id.split(":");
  return `${side==="0"?"A":"B"} · ${displayPokemonName(data.profiles.find(p=>p.id===key)?.name??key)}`;
}
function FullTrace({data,example,step}:{data:Catalog;example:SimulationSummary["example"];step:number}) {
  const [scope,setScope]=useState<"turn"|"all">("turn");
  if (!example.trace) return null;
  const events=[...example.trace,...(example.ledger??[])].sort((a,b)=>a.eventId-b.eventId);
  const matches=events.filter(event=>scope==="all"||event.action===step||event.action===0&&step===1);
  function download() {
    const url=URL.createObjectURL(new Blob([JSON.stringify(events,null,2)],{type:"application/json"}));
    const link=document.createElement("a");
    link.href=url;link.download="combat-trace.json";link.click();
    setTimeout(()=>URL.revokeObjectURL(url),0);
  }
  return <details className="record"><summary><strong>Nhật ký trận và thay đổi chỉ số</strong> · {events.length} sự kiện</summary>
    <div className="actions"><label className="field">Phạm vi log<select value={scope} onChange={e=>setScope(e.target.value==="all"?"all":"turn")}>
      <option value="turn">Lượt đang xem</option><option value="all">Toàn bộ trận</option>
    </select></label><button className="secondary" onClick={download}>Tải trace JSON</button></div>
    <ul className="readable">{traceSources.map(row=><li key={row.rule}>{displayCombatText(row.kind)} · <a href={`#mechanics/${(row.doc==="mechanics"?"pvp-":row.doc==="breakthrough"?"bt-":"")+row.section}/${row.line}`}>{row.rule}</a></li>)}</ul>
    <div className="combat-log">{matches.map(event=>{
      const payload=event as Record<string,unknown>;
      const actor=String(payload.actor??payload.source??"").split(":").at(-1);
      const profile=data.profiles.find(p=>p.id===actor);
      const skill=[...(profile?.skills??[]),...(profile?.breakthrough?.slots.flatMap(slot=>slot.choices)??[])].find(move=>move.id===payload.skill);
      const artifact=typeof payload.skill==="string"&&Object.hasOwn(artifactTechniques,payload.skill)
        ?artifactTechniques[payload.skill as ArtifactTechnique]:undefined;
      const ref=skill?.source;
      const prefix=ref?.document==="mechanics"?"pvp-":ref?.document==="breakthrough"?"bt-":"";
      return <details className="record" key={event.eventId}><summary>#{event.eventId} · {event.event}
        {skill?` · ${displayCombatText(skill.name)}`:artifact?` · ${displayCombatText(artifact.name)}`:typeof payload.skill==="string"?` · ${payload.skill}`:""}
        {typeof payload.rule==="string"?` · ${payload.rule}`:""}</summary>
        {ref&&<a href={`#mechanics/${prefix}${ref.section.split(".")[0]}/${ref.line}`}>Nguồn kỹ năng · dòng {ref.line}</a>}
        {artifact&&<a href={equipmentSourceUrl}>Nguồn đạo cụ · dòng {artifact.line}</a>}
        <pre>{JSON.stringify(event,null,2)}</pre></details>;
    })}</div>
  </details>;
}
export function ReplayView({data,id,navigate}:{data:Catalog;id?:string;navigate:(path:string)=>void}) {
  const [jobs,setJobs]=useState<Job[]>(),[selected,setSelected]=useState<Job>(),[error,setError]=useState(""),[step,setStep]=useState(0),[compare,setCompare]=useState(false);
  useEffect(()=>{
    let live=true;
    setStep(0);setCompare(false);setSelected(undefined);setError("");
    if(id)getJob(id).then(j=>{if(live)setSelected(j);}).catch(e=>{if(live)setError(e.message);});
    else listJobs().then(result=>{if(live)setJobs(result);}).catch(e=>{if(live)setError(e.message);});
    return ()=>{live=false;};
  },[id]);
  const summary=compare?selected?.result?.comparison?.summary:selected?.result;
  const events=summary?.example.events??[];
  const event=events[step];
  return <><Heading title="Xem lại trận đấu" description="Xem sự kiện từng lượt của trận mẫu trong mỗi lần chạy."/>
    {error&&<p className="notice" role="alert">{error}</p>}
    {!id&&<div className="panel pad"><h2>Lần chạy gần đây</h2>
      {!jobs&&<p role="status">Đang tải…</p>}{jobs?.length===0&&<p>Chưa có lần chạy. <a href="#simulation">Mở mô phỏng trận đấu</a></p>}
      {jobs?.map(j=><div className="record job-line" key={j.id}><div><strong>Seed {j.request.seed}{j.request.engine==="game-core"&&Object.keys(j.request.breakthrough??{}).length?" · có Đột phá k":""}{j.request.engine==="game-core"&&Object.keys(j.request.branches??{}).length?" · có nhánh Đột phá":""}{j.request.engine==="game-core"&&Object.keys(j.request.gear??{}).length?" · có đạo cụ":""}{j.request.engine==="game-core"&&j.request.resonance===false?" · tắt Cộng hưởng":""}</strong><p>{j.completed}/{j.request.count*(j.request.compareProfile?2:1)} trận · {j.status}</p></div>
        {j.status==="COMPLETED"&&<button className="secondary" onClick={()=>navigate(`replay/${j.id}`)}>Xem replay <ArrowRight size={16}/></button>}</div>)}</div>}
    {id&&<a href="#replay" className="text-button back"><ArrowLeft size={16}/> Các lần chạy</a>}
    {selected&&!event&&<p className="notice">Lần chạy đang ở trạng thái {selected.status}. Replay chỉ có sau khi hoàn thành.</p>}
    {selected&&event&&<div className="panel pad"><div className="section-title"><h2>Lượt {event.turn} / {events.length}</h2><span className="chip mint">v{summary?.dataVersion} · Engine {summary?.engineVersion} · Seed {selected.request.seed}</span></div>
      {selected.result?.comparison&&<label className="field">Replay theo hồ sơ<select value={compare?"compare":"primary"} onChange={e=>{setCompare(e.target.value==="compare");setStep(0);}}>
        <option value="primary">{mechanicProfiles[selected.result.profile??referenceProfile].label}</option>
        <option value="compare">{mechanicProfiles[selected.result.comparison.profile].label}</option>
      </select></label>}
      <label className="field">Chọn lượt<input type="range" min={0} max={events.length-1} value={step} onChange={e=>setStep(Number(e.target.value))}/></label>
      <div className="actions"><button className="secondary" disabled={!step} onClick={()=>setStep(step-1)}><ArrowLeft size={16}/> Trước</button>
      <button className="secondary" disabled={step===events.length-1} onClick={()=>setStep(step+1)}>Tiếp <ArrowRight size={16}/></button></div>
      <h3>{labelFor(data,event.actor)}</h3><p>{displayCombatText(event.move??(event.state==="stunned"?"Bị choáng":"Chờ"))} · Nộ {event.rage}</p>
      {event.targets.map(t=><article className="record pad" key={t.id}><strong>{labelFor(data,t.id)}</strong><p>HP {number(t.hp)} / {t.maxHp}</p>
        {t.parts.map((part,i)=><p key={i}>{part.kind} · mất {number(part.hpDamage)} HP · Hộ Thuẫn hấp thụ {number(part.absorbed)}</p>)}</article>)}
      <details className="record"><summary><strong>Giả định đang áp dụng</strong></summary><ul className="readable">{summary?.assumptions.map(a=><li key={a}>{displayCombatText(a)}</li>)}</ul></details>
      {summary&&<FullTrace data={data} example={summary.example} step={event.turn}/>}
    </div>}
  </>;
}
