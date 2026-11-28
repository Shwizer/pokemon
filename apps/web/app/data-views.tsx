"use client";

import { FormEvent, useEffect, useState } from "react";
import { ArrowDownToLine, BookOpen, ShieldCheck, Sun } from "lucide-react";
import { Catalog, catalogUrl, fold, ruleStatus, sourceUrl } from "./data";
import { Change, exportCsv, history, importLegacyReplays, reviewIssue } from "./storage";
import { Heading } from "./catalog-views";
import { RefLink } from "./lab";

export function Mechanics({data,section,line}:{data:Catalog;section?:string;line?:string}) {
  const [query,setQuery]=useState("");
  const [document,setDocument]=useState("mechanics");
  const collection = section?.startsWith("pvp-") ? data.mechanicsSections
    : section?.startsWith("bt-") ? data.breakthroughSections : data.sections;
  const source = collection.find(row=>row.id===section?.replace(/^(pvp-|bt-)/,""));
  const matching = data.rules.filter(r=>(!document||document===r.source.document)
    && fold([r.code,r.description].filter(Boolean).join(" ")).includes(fold(query.trim())));
  const precise = source && line ? source.body.split("\n")[Number(line)-source.source.line] : null;
  return <><Heading title="Cơ chế chiến đấu" description="Đối chiếu xác nhận PvP v2.0, hồ sơ Đột phá v1.0 và dữ liệu nền v1.9."/>
    <div className="actions"><a className="secondary" href="#mechanics"><BookOpen size={16}/> Quy tắc</a><a className="secondary" href={sourceUrl("mechanics")} download><ArrowDownToLine size={16}/> PvP v2.0</a><a className="secondary" href={sourceUrl("base")} download><ArrowDownToLine size={16}/> Nền v1.9</a>
    <a className="secondary" href={sourceUrl("breakthrough")} download><ArrowDownToLine size={16}/> Đột phá v1.0</a></div>
    {section?<section className="panel pad spaced">{source?<><h2>{source.title}</h2>{precise&&<blockquote><strong>Dòng {line}</strong><br/>{precise}</blockquote>}<pre className="source-text">{source.body}</pre></>:<p role="alert">Không tìm thấy mục nguồn.</p>}</section>:<>
    <section className="panel pad spaced"><h2>Cơ chế PvP v2.0</h2>
      <div className="pill-row spaced">{data.mechanicsSections.map(row=><RefLink {...row.source} key={row.id}/>)}</div>
    </section>
    <section className="panel pad spaced"><h2>Tra cứu mục nguồn</h2>
      <div className="pill-row">{data.sections.map(row=><RefLink section={row.id} key={row.id}/>)}</div></section>
    <section className="panel pad spaced"><h2>Hồ sơ và xác nhận Đột phá v1.0</h2><div className="pill-row spaced">{data.breakthroughSections.map(row=><RefLink section={row.id} document="breakthrough" key={row.id}/>)}</div></section>
    <section className="panel pad spaced"><h2>Độ bao phủ mô hình</h2><ul className="readable">{data.engine.assumptions.map(a=><li key={a}>{a}</li>)}</ul>
      <div className="list">{Object.entries(data.engine.profiles).map(([id,p])=><details className="record" key={id}><summary><strong>{data.profiles.find(row=>row.id===id)?.name}</strong><span>{p.moves.length} kỹ năng một phần</span></summary>
        <div className="record-body"><p>{p.moves.join(" · ")}</p><RefLink section={p.source}/></div></details>)}</div></section>
    <section className="panel pad spaced"><h2>Trích dẫn quy tắc</h2><label className="field">Tìm trong quy tắc<input value={query} onChange={e=>setQuery(e.target.value)}/></label><label className="field spaced">Nguồn quy tắc<select value={document} onChange={e=>setDocument(e.target.value)}><option value="mechanics">Cơ chế PvP v2.0</option><option value="breakthrough">Đột phá v1.0</option><option value="base">Hồ sơ nền · có mục lịch sử</option><option value="">Tất cả</option></select></label>
      <div className="list">{matching.map(r=><article key={r.id} className="record pad">{r.resolution&&<p className="notice"><strong>Áp dụng</strong> · {r.resolution.description} <RefLink {...r.resolution.source}/></p>}<p>{r.code&&<strong>{r.code} · </strong>}{r.description}</p><div className="pill-row"><span className="chip neutral">{ruleStatus[r.source.status]??r.source.status}</span><RefLink {...r.source}/></div></article>)}</div></section>
    </>}
  </>;
}

export function Audit({data,admin,refresh}:{data:Catalog;admin:boolean;refresh:()=>void}) {
  const [severity,setSeverity]=useState(""),[query,setQuery]=useState(""),[state,setState]=useState(""),
    [active,setActive]=useState(""),[note,setNote]=useState(""),[feedback,setFeedback]=useState("");
  const rows=data.issues.filter(i=>(!severity||i.severity===severity)&&(!state||i.state===state)&&fold(i.title).includes(fold(query)));
  async function save(e:FormEvent,id:string,revision:number,nextState:string){
    e.preventDefault();setFeedback("");
    const issue=data.issues.find(row=>row.id===id);
    if (!issue || issue.revision!==revision) {setFeedback("Vấn đề đã thay đổi. Tải lại dữ liệu.");return;}
    try {await reviewIssue(data.version,data.documents.base.version,issue,nextState==="OPEN"?"OPEN":"REVIEWED",note);
      setActive("");setNote("");setFeedback("Đã lưu ghi chú và lịch sử trên trình duyệt.");refresh();}
    catch(e){setFeedback((e as Error).message);}
  }
  return <><Heading title={admin?"Quản trị":"Kiểm toán dữ liệu"} description={admin?"Duyệt vấn đề và lưu lịch sử trên trình duyệt này.":"Những khoảng trống, mâu thuẫn và giá trị cần đối chiếu trong hồ sơ nền, hồ sơ Đột phá và phụ lục PvP v2.0."}/>
    <div className="panel pad"><div className="pill-row"><a className="secondary" href={sourceUrl("mechanics")} download><ArrowDownToLine size={16}/> PvP v2.0</a><a className="secondary" href={sourceUrl("base")} download><ArrowDownToLine size={16}/> Nền v1.9</a><a className="secondary" href={sourceUrl("breakthrough")} download><ArrowDownToLine size={16}/> Đột phá v1.0</a>
      <button className="secondary" onClick={()=>exportCsv(data)}><ArrowDownToLine size={16}/> CSV</button><a className="secondary" href={catalogUrl} download={`pokeland-v${data.version}.json`}><ArrowDownToLine size={16}/> JSON</a></div>
      <div className="split three spaced"><label className="field">Tìm vấn đề<input value={query} onChange={e=>setQuery(e.target.value)}/></label>
      <label className="field">Mức độ<select value={severity} onChange={e=>setSeverity(e.target.value)}><option value="">Tất cả</option>{["CRITICAL","HIGH","MEDIUM","LOW","INFORMATIONAL"].map(v=><option key={v}>{v}</option>)}</select></label>
      <label className="field">Trạng thái<select value={state} onChange={e=>setState(e.target.value)}><option value="">Tất cả</option><option value="OPEN">Đang mở</option><option value="REVIEWED">Đã duyệt</option><option value="RESOLVED">Đã giải đáp</option></select></label></div>
    </div>
    {feedback&&<p role="status" className="notice spaced">{feedback}</p>}
    <div className="section-title"><p className="muted">{rows.length} vấn đề</p></div>
    <div className="list">{rows.map(i=><details className="panel record" key={i.id}><summary><strong>{i.title}</strong><span className={`chip ${i.severity==="HIGH"?"amber":"neutral"}`}>{i.severity} · {i.state}</span></summary>
      <div className="record-body"><p className="mono">{i.id} · <RefLink {...i.source}/></p><blockquote>{i.original}</blockquote><p>Phân tích · {i.analysisImpact}</p><p>Mô phỏng · {i.simulationImpact}</p><p>Đề xuất · {i.proposal}</p>
      {i.resolution&&<p className="notice">Áp dụng · {i.resolution.description} <RefLink {...i.resolution.source}/></p>}{i.note&&<p>Ghi chú · {i.note}</p>}{admin&&i.state!=="RESOLVED"&&(active===i.id?<form onSubmit={e=>save(e,i.id,i.revision,i.state==="OPEN"?"REVIEWED":"OPEN")}><label className="field">Lý do<textarea required maxLength={1000} value={note} onChange={e=>setNote(e.target.value)}/></label>
        <button className="primary spaced">{i.state==="OPEN"?"Đánh dấu đã duyệt":"Mở lại"}</button></form>:
        <button className="secondary" onClick={()=>{setActive(i.id);setNote("");}}><ShieldCheck size={16}/> Ghi kết quả duyệt</button>)}</div>
    </details>)}</div>{!rows.length&&<p className="empty">Không có vấn đề phù hợp.</p>}
  </>;
}

export function HistoryView({data}:{data:Catalog}) {
  const [rows,setRows]=useState<Change[]>(),[error,setError]=useState("");
  useEffect(()=>{history().then(setRows).catch(()=>setError("Không thể đọc lịch sử trên trình duyệt này."));},[]);
  return <><Heading title="Lịch sử cập nhật" description="Phiên bản nguồn và các lần duyệt vấn đề trên thiết bị này."/>
    <div className="panel pad"><h2>Tài liệu ngày 28/11/2026</h2>
    <p><a href={sourceUrl("base")} download>{data.documents.base.filename}</a></p>
    <p><a href={sourceUrl("breakthrough")} download>{data.documents.breakthrough.filename}</a></p>
    <p><a href={sourceUrl("mechanics")} download>{data.documents.mechanics.filename}</a></p></div>
    {error&&<p className="notice" role="alert">{error}</p>}{!rows&&!error&&<p role="status">Đang tải…</p>}
    {rows?.length===0&&<p className="empty">Thiết bị này chưa có thay đổi kiểm toán.</p>}
    {rows?.map(row=><details className="panel record spaced" key={row.id}><summary><strong>Kiểm toán · {row.entity_id}</strong>
      <span>{new Date(row.created_at).toLocaleString("vi-VN",{timeZone:"Asia/Bangkok"})} · v{row.version}</span></summary><pre className="source-text">{JSON.stringify(row.current,null,2)}</pre></details>)}
  </>;
}
export function SettingsView({light,toggle,refresh}:{light:boolean;toggle:()=>void;refresh:()=>void}) {
  const [feedback,setFeedback]=useState("");
  return <><Heading title="Cài đặt" description="Tùy chỉnh không gian làm việc trên thiết bị này."/>
    <section className="panel pad"><h2>Giao diện</h2><p>Chế độ đang bật · {light?"Sáng":"Tối"}</p><button className="secondary" onClick={toggle}><Sun size={16}/> Đổi chế độ</button></section>
    <section className="panel pad spaced"><h2>Replay từ bản v1.8</h2><p>Nhập tệp sao lưu JSON chứa các lần chạy cũ. Các replay đã có trên thiết bị được giữ nguyên.</p>
    <label className="field spaced">Chọn tệp sao lưu v1.8<input type="file" accept="application/json,.json" onChange={async e=>{
      const file=e.currentTarget.files?.[0];
      e.currentTarget.value="";
      if(!file)return;
      try {const n=await importLegacyReplays(file);setFeedback(`Đã nhập ${n} replay.`);refresh();}
      catch(e){setFeedback(e instanceof Error?e.message:"Không thể đọc tệp sao lưu.");}
    }}/></label>{feedback&&<p role="status">{feedback}</p>}</section></>;
}
