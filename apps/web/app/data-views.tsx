"use client";

import { displayPokemonName, displayCombatText } from "./display-terms";
import { useState } from "react";
import { ArrowDownToLine, BookOpen, Sun } from "lucide-react";
import { Catalog, equipmentSourceUrl, fold, ruleStatus, sourceUrl } from "./data";
import { importLegacyReplays } from "./storage";
import { Heading } from "./catalog-views";
import { RefLink } from "./lab";

export function Mechanics({data,section,line}:{data:Catalog;section?:string;line?:string}) {
  const [query,setQuery]=useState("");
  const [document,setDocument]=useState("mechanics");
  const collection = section?.startsWith("pvp-") ? data.mechanicsSections
    : section?.startsWith("bt-") ? data.breakthroughSections : data.sections;
  const source = collection.find(row=>row.id===section?.replace(/^(pvp-|bt-)/,""));
  const matching = data.rules.filter(r=>(!document||document===r.source.document)
    && fold([r.code,r.description,displayCombatText(r.description)].filter(Boolean).join(" ")).includes(fold(query.trim())));
  const precise = source && line ? source.body.split("\n")[Number(line)-source.source.line] : null;
  return <><Heading title="Cơ chế chiến đấu" description="Đối chiếu xác nhận PvP v2.0, hồ sơ Đột phá v1.0 và dữ liệu nền v1.9."/>
    <div className="actions"><a className="secondary" href="#mechanics"><BookOpen size={16}/> Quy tắc</a><a className="secondary" href={sourceUrl("mechanics")} download><ArrowDownToLine size={16}/> PvP v2.0</a><a className="secondary" href={sourceUrl("base")} download><ArrowDownToLine size={16}/> Nền v1.9</a>
    <a className="secondary" href={sourceUrl("breakthrough")} download><ArrowDownToLine size={16}/> Đột phá v1.0</a>
    <a className="secondary" href={equipmentSourceUrl} download><ArrowDownToLine size={16}/> Trang bị và đạo cụ</a></div>
    {section?<section className="panel pad spaced">{source?<><h2>{source.title}</h2>{precise&&<blockquote><strong>Dòng {line}</strong><br/>{precise}</blockquote>}<pre className="source-text">{source.body}</pre></>:<p role="alert">Không tìm thấy mục nguồn.</p>}</section>:<>
    <section className="panel pad spaced"><h2>Cơ chế PvP v2.0</h2>
      <div className="pill-row spaced">{data.mechanicsSections.map(row=><RefLink {...row.source} key={row.id}/>)}</div>
    </section>
    <section className="panel pad spaced"><h2>Tra cứu mục nguồn</h2>
      <div className="pill-row">{data.sections.map(row=><RefLink section={row.id} key={row.id}/>)}</div></section>
    <section className="panel pad spaced"><h2>Hồ sơ và xác nhận Đột phá v1.0</h2><div className="pill-row spaced">{data.breakthroughSections.map(row=><RefLink section={row.id} document="breakthrough" key={row.id}/>)}</div></section>
    <section className="panel pad spaced"><h2>Độ bao phủ mô hình</h2><ul className="readable">{data.engine.assumptions.map(a=><li key={a}>{displayCombatText(a)}</li>)}</ul>
      <div className="list">{Object.entries(data.engine.profiles).map(([id,p])=><details className="record" key={id}><summary><strong>{displayPokemonName(data.profiles.find(row=>row.id===id)?.name)}</strong><span>{p.moves.length} kỹ năng · {p.origin==="game"?"dữ liệu game":"kỹ năng repo"}</span></summary>
        <div className="record-body"><p>{p.moves.map(displayCombatText).join(" · ")}</p><RefLink section={p.source}/></div></details>)}</div></section>
    <section className="panel pad spaced"><h2>Trích dẫn quy tắc</h2><label className="field">Tìm trong quy tắc<input value={query} onChange={e=>setQuery(e.target.value)}/></label><label className="field spaced">Nguồn quy tắc<select value={document} onChange={e=>setDocument(e.target.value)}><option value="mechanics">Cơ chế PvP v2.0</option><option value="breakthrough">Đột phá v1.0</option><option value="base">Hồ sơ nền · có mục lịch sử</option><option value="">Tất cả</option></select></label>
      <div className="list">{matching.map(r=><article key={r.id} className="record pad">{r.resolution&&<p className="notice"><strong>Áp dụng</strong> · {displayCombatText(r.resolution.description)} <RefLink {...r.resolution.source}/></p>}<p>{r.code&&<strong>{r.code} · </strong>}{displayCombatText(r.description)}</p><div className="pill-row"><span className="chip neutral">{ruleStatus[r.source.status]??r.source.status}</span><RefLink {...r.source}/></div></article>)}</div></section>
    </>}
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
