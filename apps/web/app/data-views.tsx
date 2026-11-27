"use client";

import { FormEvent, useEffect, useState } from "react";
import { ArrowDownToLine, BookOpen, ShieldCheck, Sun } from "lucide-react";
import { api, Catalog, fold } from "./data";
import { Heading } from "./catalog-views";
import { RefLink } from "./lab";

export function Mechanics({data,section}:{data:Catalog;section?:string}) {
  const [source,setSource]=useState<{title:string;body:string}>(),[error,setError]=useState(""),[query,setQuery]=useState("");
  useEffect(()=>{let live=true;setSource(undefined);setError("");
    if(section)api<{title:string;body:string}>(`/sections/${section}`).then(row=>{if(live)setSource(row);}).catch(e=>{if(live)setError(e.message);});
    return ()=>{live=false;};
  },[section]);
  return <><Heading title="Cơ chế chiến đấu" description="Tài liệu gốc, xác nhận của người dùng và giả định mô hình."/>
    <div className="actions"><a className="secondary" href="#mechanics"><BookOpen size={16}/> Quy tắc</a><a className="secondary" href="/api/source"><ArrowDownToLine size={16}/> Nguồn Markdown</a></div>
    {error&&<p className="notice spaced" role="alert">{error}</p>}
    {section?<section className="panel pad spaced">{source?<><h2>{source.title}</h2><pre className="source-text">{source.body}</pre></>:!error&&<p role="status">Đang tải mục nguồn…</p>}</section>:<>
    <section className="panel pad spaced"><h2>Tra cứu mục nguồn</h2>
      <div className="pill-row">{Array.from({length:29},(_,i)=><RefLink section={String(i+1)} key={i}/>)}</div></section>
    <section className="panel pad spaced"><h2>Độ bao phủ mô hình</h2><ul className="readable">{data.engine.assumptions.map(a=><li key={a}>{a}</li>)}</ul>
      <div className="list">{Object.entries(data.engine.profiles).map(([id,p])=><details className="record" key={id}><summary><strong>{data.profiles.find(row=>row.id===id)?.name}</strong><span>{p.moves.length} kỹ năng một phần</span></summary>
        <div className="record-body"><p>{p.moves.join(" · ")}</p><RefLink section={p.source}/></div></details>)}</div></section>
    <section className="panel pad spaced"><h2>Trích dẫn quy tắc</h2><label className="field">Tìm trong quy tắc<input value={query} onChange={e=>setQuery(e.target.value)}/></label><div className="list">{data.rules.filter(r=>fold(r.description).includes(fold(query))).map(r=><article key={r.id} className="record pad"><p>{r.description}</p><div className="pill-row"><span className="chip neutral">{r.source.status}</span><RefLink {...r.source}/></div></article>)}</div></section>
    </>}
  </>;
}

export function Audit({data,admin,refresh}:{data:Catalog;admin:boolean;refresh:()=>void}) {
  const [severity,setSeverity]=useState(""),[query,setQuery]=useState(""),[state,setState]=useState(""),
    [token,setToken]=useState(""),[active,setActive]=useState(""),[note,setNote]=useState(""),[feedback,setFeedback]=useState("");
  const rows=data.issues.filter(i=>(!severity||i.severity===severity)&&(!state||i.state===state)&&fold(i.title).includes(fold(query)));
  async function save(e:FormEvent,id:string,revision:number,nextState:string){
    e.preventDefault();setFeedback("");
    try {await api(`/audit/${id}`,{method:"PATCH",headers:{"Content-Type":"application/json",Authorization:`Bearer ${token}`},
      body:JSON.stringify({state:nextState,note,revision})});setActive("");setNote("");setFeedback("Đã lưu ghi chú và lịch sử.");refresh();}
    catch(e){setFeedback((e as Error).message);}
  }
  return <><Heading title={admin?"Quản trị":"Kiểm toán dữ liệu"} description={admin?"Duyệt vấn đề và ghi lý do vào lịch sử PostgreSQL.":"Những khoảng trống, mâu thuẫn và giá trị cần đối chiếu trong tài liệu v1.8."}/>
    <div className="panel pad"><div className="pill-row"><a className="secondary" href="/api/source"><ArrowDownToLine size={16}/> Markdown</a>
      <a className="secondary" href="/api/export.csv"><ArrowDownToLine size={16}/> CSV</a><a className="secondary" href="/api/catalog" download="pokeland-v1.8.json"><ArrowDownToLine size={16}/> JSON</a></div>
      {admin&&<label className="field spaced">Token quản trị<input type="password" autoComplete="off" value={token} onChange={e=>setToken(e.target.value)} /></label>}
      <div className="split three spaced"><label className="field">Tìm vấn đề<input value={query} onChange={e=>setQuery(e.target.value)}/></label>
      <label className="field">Mức độ<select value={severity} onChange={e=>setSeverity(e.target.value)}><option value="">Tất cả</option>{["CRITICAL","HIGH","MEDIUM","LOW","INFORMATIONAL"].map(v=><option key={v}>{v}</option>)}</select></label>
      <label className="field">Trạng thái<select value={state} onChange={e=>setState(e.target.value)}><option value="">Tất cả</option><option value="OPEN">Đang mở</option><option value="REVIEWED">Đã duyệt</option></select></label></div>
    </div>
    {feedback&&<p role="status" className="notice spaced">{feedback}</p>}
    <div className="section-title"><p className="muted">{rows.length} vấn đề</p></div>
    <div className="list">{rows.map(i=><details className="panel record" key={i.id}><summary><strong>{i.title}</strong><span className={`chip ${i.severity==="HIGH"?"amber":"neutral"}`}>{i.severity} · {i.state}</span></summary>
      <div className="record-body"><p className="mono">{i.id} · <RefLink {...i.source}/></p><blockquote>{i.original}</blockquote><p>Phân tích · {i.analysisImpact}</p><p>Mô phỏng · {i.simulationImpact}</p><p>Đề xuất · {i.proposal}</p>
      {i.note&&<p>Ghi chú · {i.note}</p>}{admin&&(active===i.id?<form onSubmit={e=>save(e,i.id,i.revision,i.state==="OPEN"?"REVIEWED":"OPEN")}><label className="field">Lý do<textarea required maxLength={1000} value={note} onChange={e=>setNote(e.target.value)}/></label>
        <button className="primary spaced" disabled={!token}>{i.state==="OPEN"?"Đánh dấu đã duyệt":"Mở lại"}</button></form>:
        <button className="secondary" onClick={()=>{setActive(i.id);setNote("");}}><ShieldCheck size={16}/> Ghi kết quả duyệt</button>)}</div>
    </details>)}</div>{!rows.length&&<p className="empty">Không có vấn đề phù hợp.</p>}
  </>;
}

export function HistoryView() {
  const [rows,setRows]=useState<{id:number;entity:string;entity_id:string;version:string;created_at:string;current:Record<string,unknown>}[]>(),[error,setError]=useState("");
  useEffect(()=>{api<NonNullable<typeof rows>>("/history").then(setRows).catch(e=>setError(e.message));},[]);
  return <><Heading title="Lịch sử cập nhật" description="Phiên bản dữ liệu nhập và các lần xem xét vấn đề."/>
    {error&&<p className="notice" role="alert">{error}</p>}{!rows&&!error&&<p role="status">Đang tải…</p>}
    {rows?.map(row=><details className="panel record spaced" key={row.id}><summary><strong>{row.entity==="source"?"Import tài liệu nguồn":`Kiểm toán · ${row.entity_id}`}</strong>
      <span>{new Date(row.created_at).toLocaleString("vi-VN",{timeZone:"Asia/Bangkok"})} · v{row.version}</span></summary><pre className="source-text">{JSON.stringify(row.current,null,2)}</pre></details>)}
  </>;
}
export function SettingsView({light,toggle}:{light:boolean;toggle:()=>void}) {
  return <><Heading title="Cài đặt" description="Tùy chỉnh không gian làm việc trên thiết bị này."/>
    <section className="panel pad"><h2>Giao diện</h2><p>Chế độ đang bật · {light?"Sáng":"Tối"}</p><button className="secondary" onClick={toggle}><Sun size={16}/> Đổi chế độ</button></section></>;
}
