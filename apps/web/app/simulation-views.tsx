"use client";

import { FormEvent, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Play, X } from "lucide-react";
import { api, Catalog, Job, number } from "./data";
import { Heading, Picker } from "./catalog-views";

const notice = "Tỷ lệ thắng mô phỏng không phải tỷ lệ thắng thực chiến trên máy chủ Pokeland Legends.";

export function Simulator({data,navigate,onComplete}:{data:Catalog;navigate:(path:string)=>void;onComplete:()=>void}) {
  const [size,setSize]=useState(3), [left,setLeft]=useState(["miraidon","koraidon","archaludon"]),
    [right,setRight]=useState(["black-kyurem","white-kyurem","unova-kyurem"]);
  const [seed,setSeed]=useState(1000),[count,setCount]=useState(1),[scale,setScale]=useState(.6),
    [strategy,setStrategy]=useState("balanced"),[mode,setMode]=useState("research");
  const [job,setJob]=useState<Job>(),[error,setError]=useState(""),[sending,setSending]=useState(false);
  const running=job?.status==="QUEUED"||job?.status==="RUNNING";
  const eligible=data.profiles.filter(p=>p.id in data.engine.profiles&&(size===1||!p.soloOnly));
  useEffect(()=>{
    if(!running||!job)return;
    const timer=window.setInterval(()=>{
      api<Job>(`/simulations/${job.id}`).then(next=>{setJob(next);if(next.status==="COMPLETED")onComplete();})
        .catch(e=>setError(e.message));
    },850);
    return ()=>clearInterval(timer);
  },[job?.id,running,onComplete]);
  async function start(e:FormEvent){
    e.preventDefault();setError("");setJob(undefined);setSending(true);
    try {setJob(await api<Job>("/simulations",{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({left:left.slice(0,size),right:right.slice(0,size),count,seed,scale,strategy,mode})}));}
    catch(e){setError((e as Error).message);}finally{setSending(false);}
  }
  async function stop(){
    if(!job)return;
    try {await api(`/simulations/${job.id}`,{method:"DELETE"});setJob(await api<Job>(`/simulations/${job.id}`));}
    catch(e){setError((e as Error).message);}
  }
  return <><Heading title="Battle Simulator" description="Mô hình nghiên cứu có seed và worker xử lý theo lô."/>
    <div className="notice">{notice}</div>
    <form className="panel pad spaced" onSubmit={start}>
      <div className="split three"><label className="field">Kích thước đội<select value={size} onChange={e=>{
        const next=Number(e.target.value);setSize(next);if(next>1){setLeft(l=>l.map(id=>id==="arceus"?"":id));setRight(r=>r.map(id=>id==="arceus"?"":id));}
      }}><option value={1}>1v1 · nghiên cứu</option><option value={2}>2v2 · nghiên cứu</option><option value={3}>3v3</option></select></label>
      <label className="field">Chế độ<select value={mode} onChange={e=>setMode(e.target.value)}><option value="research">Research</option><option value="strict">Strict</option></select></label>
      <label className="field">Chiến thuật<select value={strategy} onChange={e=>setStrategy(e.target.value)}><option value="balanced">Cân bằng</option><option value="defensive">Ưu tiên phòng thủ</option><option value="focus">Tập trung HP thấp</option></select></label></div>
      <div className="split spaced">{[[left,setLeft,"Đội A"],[right,setRight,"Đội B"]].map(([list,setList,title])=>{
        const ids=list as string[],setter=setList as (ids:string[])=>void;
        return <div className="team-side" key={String(title)}><h3>{String(title)}</h3>{ids.slice(0,size).map((id,i)=><Picker key={i} label={`Vị trí ${i+1}`}
          profiles={eligible} value={id} exclude={ids.slice(0,size)} onChange={value=>setter(ids.map((v,j)=>i===j?value:v))}/>)}</div>;
      })}</div>
      <div className="split three spaced"><label className="field">Số trận<input type="number" min="1" max="1000" required value={count} onChange={e=>setCount(Number(e.target.value))}/></label>
      <label className="field">Seed đầu<input type="number" min="0" max={2**32-1} required value={seed} onChange={e=>setSeed(Number(e.target.value))}/></label>
      <label className="field">Hệ số sát thương<select value={scale} onChange={e=>setScale(Number(e.target.value))}>{[.2,.4,.6,.9].map(value=><option value={value} key={value}>{value}</option>)}</select></label></div>
      <details className="record spaced"><summary><strong>Giả định và giới hạn engine v{data.engine.version}</strong></summary><ul className="readable">{data.engine.assumptions.map(text=><li key={text}>{text}</li>)}</ul></details>
      <div className="actions"><button type="submit" className="primary" disabled={sending||running}><Play size={16}/>{sending?"Đang gửi…":"Chạy mô phỏng"}</button>
      {running&&<button type="button" className="secondary" onClick={stop}><X size={16}/> Hủy lần chạy</button>}</div>
    </form>
    {error&&<p className="notice spaced" role="alert">{error}</p>}
    {job&&<section className="panel pad spaced" aria-live="polite"><h2>Kết quả mô phỏng</h2><p>{job.status} · {job.completed}/{job.request.count} trận</p>
      {running&&<progress max={job.request.count} value={job.completed}/>}
      {job.error&&<p className="notice">{job.error}</p>}
      {job.result&&<><div className="stat-grid">
        {[["A thắng",job.result.counts.left],["B thắng",job.result.counts.right],["Hòa",job.result.counts.draw],["Hành động TB",job.result.actionsMean]].map(([label,value])=><div className="stat-card" key={label}><small>{label}</small><strong>{number(Number(value))}</strong></div>)}</div>
        <p className="muted">Khoảng Wilson 95% cho tần suất A thắng · {job.result.leftWinInterval.map(v=>`${number(100*v)}%`).join(" – ")}. Seed {job.request.seed}.</p>
        <div className="table-wrap"><table><thead><tr><th>Thành viên</th><th>Sát thương TB</th><th>Harvest TB</th><th>Nhận TB</th><th>Hành động TB</th></tr></thead>
          <tbody>{Object.entries(job.result.meanTotals).map(([id,s])=><tr key={id}><td>{labelFor(data,id)}</td>{[s.damage,s.harvest,s.received,s.actions].map((value,i)=><td key={i}>{number(value)}</td>)}</tr>)}</tbody></table></div>
        <button className="text-button" onClick={()=>navigate(`replay/${job.id}`)}>Xem replay mẫu <ArrowRight size={16}/></button></>}
    </section>}
  </>;
}
function labelFor(data:Catalog,id:string) {
  const [side,,key]=id.split(":");
  return `${side==="0"?"A":"B"} · ${data.profiles.find(p=>p.id===key)?.name??key}`;
}
export function ReplayView({data,id,navigate}:{data:Catalog;id?:string;navigate:(path:string)=>void}) {
  const [jobs,setJobs]=useState<Job[]>(),[selected,setSelected]=useState<Job>(),[error,setError]=useState(""),[step,setStep]=useState(0);
  useEffect(()=>{
    let live=true;
    setStep(0);setSelected(undefined);setError("");
    if(id)api<Job>(`/simulations/${id}`).then(j=>{if(live)setSelected(j);}).catch(e=>{if(live)setError(e.message);});
    else api<Job[]>("/simulations").then(result=>{if(live)setJobs(result);}).catch(e=>{if(live)setError(e.message);});
    return ()=>{live=false;};
  },[id]);
  const events=selected?.result?.example.events??[];
  const event=events[step];
  return <><Heading title="Battle Replay" description="Xem sự kiện từng lượt của trận mẫu trong mỗi lần chạy."/>
    {error&&<p className="notice" role="alert">{error}</p>}
    {!id&&<div className="panel pad"><h2>Lần chạy gần đây</h2>
      {!jobs&&<p role="status">Đang tải…</p>}{jobs?.length===0&&<p>Chưa có lần chạy. <a href="#simulation">Mở Battle Simulator</a></p>}
      {jobs?.map(j=><div className="record job-line" key={j.id}><div><strong>Seed {j.request.seed}</strong><p>{j.completed}/{j.request.count} trận · {j.status}</p></div>
        {j.status==="COMPLETED"&&<button className="secondary" onClick={()=>navigate(`replay/${j.id}`)}>Xem replay <ArrowRight size={16}/></button>}</div>)}</div>}
    {id&&<a href="#replay" className="text-button back"><ArrowLeft size={16}/> Các lần chạy</a>}
    {selected&&!event&&<p className="notice">Lần chạy đang ở trạng thái {selected.status}. Replay chỉ có sau khi hoàn thành.</p>}
    {selected&&event&&<div className="panel pad"><div className="section-title"><h2>Lượt {event.turn} / {events.length}</h2><span className="chip mint">Seed {selected.request.seed}</span></div>
      <label className="field">Chọn lượt<input type="range" min={0} max={events.length-1} value={step} onChange={e=>setStep(Number(e.target.value))}/></label>
      <div className="actions"><button className="secondary" disabled={!step} onClick={()=>setStep(step-1)}><ArrowLeft size={16}/> Trước</button>
      <button className="secondary" disabled={step===events.length-1} onClick={()=>setStep(step+1)}>Tiếp <ArrowRight size={16}/></button></div>
      <h3>{labelFor(data,event.actor)}</h3><p>{event.move??(event.state==="stunned"?"Bị choáng":"Chờ")} · Nộ {event.rage}%</p>
      {event.targets.map(t=><article className="record pad" key={t.id}><strong>{labelFor(data,t.id)}</strong><p>HP {number(t.hp)} / {t.maxHp}</p>
        {t.parts.map((part,i)=><p key={i}>{part.kind} · mất {number(part.hpDamage)} HP · khiên hấp thụ {number(part.absorbed)}</p>)}</article>)}
      <details className="record"><summary><strong>Giả định đang áp dụng</strong></summary><ul className="readable">{selected.result?.assumptions.map(a=><li key={a}>{a}</li>)}</ul></details>
    </div>}
  </>;
}
