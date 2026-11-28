"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Play, X } from "lucide-react";
import { Catalog, Job, number, RunRequest, SimulationSummary } from "./data";
import { getJob, listJobs, saveJob } from "./storage";
import { ENGINE_VERSION, prepareRun, simulateInBrowser } from "./research/client";
import { Heading, Picker } from "./catalog-views";
import { traceSources } from "./research/unified/batch";
import { mechanicProfiles, profileId, referenceProfile, type ProfileId } from "./research/unified/profiles";
import { teamIds } from "./research/unified/opening";
import { supportedIds, variantChoices } from "./research/unified/skills";

const choices=Object.entries(mechanicProfiles);
const strategies=[["balanced","Chiến thuật"],["focus","Tấn công"],["contextual","Theo trạng thái trận"],["defensive","Ngẫu nhiên"]];
const notice = "Tỷ lệ thắng mô phỏng không phải tỷ lệ thắng thực chiến trên máy chủ Pokeland Legends.";

export function Simulator({data,navigate,onComplete}:{data:Catalog;navigate:(path:string)=>void;onComplete:()=>void}) {
  const [left,setLeft]=useState(["miraidon","koraidon","archaludon"]),
    [right,setRight]=useState(["black-kyurem","white-kyurem","unova-kyurem"]);
  const [seed,setSeed]=useState(1000),[count,setCount]=useState(1),
    [strategy,setStrategy]=useState<RunRequest["strategy"]>("balanced"),
    [rightStrategy,setRightStrategy]=useState<RunRequest["strategy"]>("balanced"),
    [profile,setProfile]=useState<ProfileId>("reference-v41"),[compareProfile,setCompareProfile]=useState<ProfileId|"">(""),
    [builds,setBuilds]=useState<Record<string,number>>({}),[variants,setVariants]=useState<Record<string,string>>({}),
    [accuracy,setAccuracy]=useState(""),[evasion,setEvasion]=useState("");
  const [job,setJob]=useState<Job>(),[error,setError]=useState(""),[sending,setSending]=useState(false);
  const execution=useRef<{cancel:()=>void}|null>(null);
  const running=job?.status==="RUNNING";
  const eligible=data.profiles.filter(p=>supportedIds.includes(p.id)&&!p.archiveOnly);
  useEffect(()=>()=>{execution.current?.cancel();},[]);
  async function start(e:FormEvent){
    e.preventDefault();setError("");setJob(undefined);setSending(true);
    let current:Job|undefined;
    let completed=0;
    try {
      const selectedBuilds=Object.fromEntries([left,right].flatMap((team,side)=>
        team.map(id=>`${side}:${id}`).filter(key=>builds[key]!==undefined).map(key=>[key,builds[key]])));
      const selectedVariants=Object.fromEntries([left,right].flatMap((team,side)=>
        team.map(id=>`${side}:${id}`).filter(key=>variants[key]!==undefined).map(key=>[key,variants[key]])));
      if (Boolean(accuracy)!==Boolean(evasion)) throw new Error("Nhập cả Chính xác và Né hoặc để trống cả hai.");
      const calibration=accuracy?{accuracy:{baseAccuracy:Number(accuracy)/100,baseEvasion:Number(evasion)/100}}:undefined;
      const request:RunRequest={left,right,count,seed,scale:7/15,strategy,rightStrategy,profile,variants:selectedVariants,calibration,
        ...(compareProfile?{compareProfile}:{}),builds:selectedBuilds,mode:"diagnostic"};
      const task=prepareRun(data,request);
      const bytes=crypto.getRandomValues(new Uint32Array(4));
      current={id:Array.from(bytes,n=>n.toString(16).padStart(8,"0")).join(""),status:"RUNNING",completed:0,created_at:new Date().toISOString(),request:{...request,engineVersion:ENGINE_VERSION}};
      setJob(current);
      const base=current;
      const runner=simulateInBrowser(task,n=>{completed=n;setJob({...base,completed:n});});
      execution.current=runner;
      const result=await runner.result;
      current={...base,status:"COMPLETED",completed:count*(compareProfile?2:1),result};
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
    <div className="notice">{notice}</div>
    <form className="panel pad spaced" onSubmit={start}>
      <p className="notice">Engine v{ENGINE_VERSION} · mô phỏng 3v3 nghiên cứu. Ranking chính thức vẫn khóa.</p>
      <div className="split">
        <label className="field">Hồ sơ cơ chế<select value={profile} onChange={e=>{
          const id=profileId(e.target.value);
          setProfile(id);
          if (id===compareProfile) setCompareProfile("");
        }}>{choices.map(([id,meta])=><option key={id} value={id}>{meta.label}</option>)}</select></label>
        <label className="field">So sánh cùng seed<select value={compareProfile} onChange={e=>setCompareProfile(e.target.value?profileId(e.target.value):"")}>
          <option value="">Tắt so sánh</option>{choices.filter(([id])=>id!==profile).map(([id,meta])=><option key={id} value={id}>{meta.label}</option>)}
        </select></label>
      </div>
      <p className="muted">{mechanicProfiles[profile].assumptions} · {mechanicProfiles[profile].source}</p>
      {compareProfile&&<p className="muted">{mechanicProfiles[compareProfile].assumptions} · {mechanicProfiles[compareProfile].source}</p>}
      <div className="split spaced">{[left,right].map((ids,side)=>{
        const setter=side===0?setLeft:setRight;
        const setterAI=side===0?setStrategy:setRightStrategy;
        const title=side===0?"Đội A":"Đội B";
        return <div className="team-side" key={side}><h3>{title}</h3>
          <label className="field">Đội mẫu {title}<select value="" onChange={e=>{
            const roster=teamIds[e.target.value as keyof typeof teamIds];
            if (roster) setter([...roster]);
          }}><option value="">Chọn đội mẫu</option>{Object.keys(teamIds).map(team=><option key={team}>{team}</option>)}</select></label>
          <label className="field">Chiến thuật {title}<select value={side===0?strategy:rightStrategy} onChange={e=>setterAI(e.target.value as RunRequest["strategy"])}>
            {strategies.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
          {ids.map((id,i)=><div key={i} className="split">
            <Picker label={`Vị trí ${i+1}`} profiles={eligible} value={id} exclude={ids} onChange={value=>setter(ids.map((v,j)=>i===j?value:v))}/>
            <label className="field">Đầu tư vị trí {i+1}<input type="number" min=".1" max="10" step="any" required
              value={builds[`${side}:${id}`]??1} onChange={e=>setBuilds({...builds,[`${side}:${id}`]:Number(e.target.value)})}/></label>
            {variantChoices[id]&&<label className="field">Nhánh Skill 3 vị trí {i+1}<select value={variants[`${side}:${id}`]??variantChoices[id][0]}
              onChange={e=>setVariants({...variants,[`${side}:${id}`]:e.target.value})}>
              {variantChoices[id].map(branch=><option key={branch} value={branch}>{branch.endsWith("-1")?"Revelation Dance":"Glare"}</option>)}
            </select></label>}
          </div>)}</div>;
      })}</div>
      <p className="muted">Đầu tư là hệ số mô hình áp vào sáu chỉ số khởi tạo. Bộ kỹ năng dùng nhánh đã được hỗ trợ trong engine.</p>
      <div className="split spaced"><label className="field">Số trận<input type="number" min="1" max="1000" required value={count} onChange={e=>setCount(Number(e.target.value))}/></label>
      <label className="field">Seed đầu<input type="number" min="0" max={2**32-1} required value={seed} onChange={e=>setSeed(Number(e.target.value))}/></label>
      </div>
      <details className="record spaced"><summary>Chính xác và Né do người chạy cung cấp</summary>
        <div className="split"><label className="field">Chính xác cơ sở (%)<input type="number" min="0" max="100" step="any" value={accuracy} onChange={e=>setAccuracy(e.target.value)}/></label>
        <label className="field">Né cơ sở (%)<input type="number" min="0" max="100" step="any" value={evasion} onChange={e=>setEvasion(e.target.value)}/></label></div>
        <p>Để trống nếu chưa có số đo. Khi nhập, hai hồ sơ dùng chung các giá trị này.</p>
      </details>
      <div className="actions"><button type="submit" className="primary" disabled={sending||running}><Play size={16}/>{sending?"Đang tính…":"Chạy mô phỏng"}</button>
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
        {job.result.comparison&&<div className="record pad"><h3>{mechanicProfiles[job.result.comparison.profile].label}</h3>
          <p>A thắng {job.result.comparison.summary.counts.left} · B thắng {job.result.comparison.summary.counts.right} · Hòa {job.result.comparison.summary.counts.draw}</p>
          <p>{job.result.comparison.changedWinners}/{job.request.count} cặp cùng seed đổi kết quả. Hành động TB {number(job.result.comparison.summary.actionsMean)}.</p></div>}
        <ul className="readable">{job.result.assumptions.map(a=><li key={a}>{a}</li>)}</ul>
        <button className="text-button" onClick={()=>navigate(`replay/${job.id}`)}>Xem replay mẫu <ArrowRight size={16}/></button></>}
    </section>}
  </>;
}
function labelFor(data:Catalog,id:string) {
  const [side,,key]=id.split(":");
  return `${side==="0"?"A":"B"} · ${data.profiles.find(p=>p.id===key)?.name??key}`;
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
    <ul className="readable">{traceSources.map(row=><li key={row.rule}>{row.kind} · <a href={`#mechanics/${(row.doc==="mechanics"?"pvp-":row.doc==="breakthrough"?"bt-":"")+row.section}/${row.line}`}>{row.rule}</a></li>)}</ul>
    <div className="combat-log">{matches.map(event=>{
      const payload=event as Record<string,unknown>;
      const actor=String(payload.actor??payload.source??"").split(":").at(-1);
      const profile=data.profiles.find(p=>p.id===actor);
      const skill=[...(profile?.skills??[]),...(profile?.breakthrough?.slots.flatMap(slot=>slot.choices)??[])].find(move=>move.id===payload.skill);
      const ref=skill?.source;
      const prefix=ref?.document==="mechanics"?"pvp-":ref?.document==="breakthrough"?"bt-":"";
      return <details className="record" key={event.eventId}><summary>#{event.eventId} · {event.event}
        {skill?` · ${skill.name}`:typeof payload.skill==="string"?` · ${payload.skill}`:""}
        {typeof payload.rule==="string"?` · ${payload.rule}`:""}</summary>
        {ref&&<a href={`#mechanics/${prefix}${ref.section.split(".")[0]}/${ref.line}`}>Nguồn kỹ năng · dòng {ref.line}</a>}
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
      {jobs?.map(j=><div className="record job-line" key={j.id}><div><strong>Seed {j.request.seed}</strong><p>{j.completed}/{j.request.count*(j.request.compareProfile?2:1)} trận · {j.status}</p></div>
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
      <h3>{labelFor(data,event.actor)}</h3><p>{event.move??(event.state==="stunned"?"Bị choáng":"Chờ")} · Nộ {event.rage}%</p>
      {event.targets.map(t=><article className="record pad" key={t.id}><strong>{labelFor(data,t.id)}</strong><p>HP {number(t.hp)} / {t.maxHp}</p>
        {t.parts.map((part,i)=><p key={i}>{part.kind} · mất {number(part.hpDamage)} HP · khiên hấp thụ {number(part.absorbed)}</p>)}</article>)}
      <details className="record"><summary><strong>Giả định đang áp dụng</strong></summary><ul className="readable">{summary?.assumptions.map(a=><li key={a}>{a}</li>)}</ul></details>
      {summary&&<FullTrace data={data} example={summary.example} step={event.turn}/>}
    </div>}
  </>;
}
