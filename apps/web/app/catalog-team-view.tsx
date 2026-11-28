"use client";

import { useEffect, useMemo, useState } from "react";
import { fold, type Catalog, type Ref } from "./data";
import { profileConfirmationSource } from "./profile-confirmations";
import { catalogRosterKey } from "./research/catalog-league-config";
import { planCatalogInBrowser } from "./research/client";
import type { CatalogTeamPlan } from "./research/catalog-teams";

const prefix=process.env.NEXT_PUBLIC_BASE_PATH??"";
function sourcePath(ref:Ref) {
  const section=ref.section.split(".")[0];
  const kind=ref.document==="breakthrough"?"bt-":ref.document==="mechanics"?"pvp-":"";
  return `#mechanics/${kind}${section}/${ref.line}`;
}
const evidenceLabel={named:"Liên kết theo tên",typed:"Buff đúng hệ",conditional:"Phối hợp hiệu ứng",support:"Hỗ trợ đồng đội"};

export function CatalogTeamView({data}:{data:Catalog}) {
  const [plan,setPlan]=useState<CatalogTeamPlan>();
  const [error,setError]=useState("");
  const [query,setQuery]=useState("");
  const profiles=useMemo(()=>new Map(data.profiles.map(profile=>[profile.id,profile])),[data.profiles]);
  const rosterKey=useMemo(()=>catalogRosterKey(data),[data]);
  useEffect(()=>{
    const request=new AbortController();
    let cancel: (()=>void)|undefined;
    setPlan(undefined);setError("");
    fetch(`${prefix}/catalog/catalog-teams-v41.json?confirmations=${profileConfirmationSource.version}`,{signal:request.signal})
      .then(response=>{
        if (!response.ok) throw new Error("Không tải được danh sách phân đội.");
        return response.json() as Promise<CatalogTeamPlan>;
      }).then(result=>{
        if (result.schema!==2||result.official!==false||result.rosterKey!==rosterKey||
            result.profileConfirmationVersion!==profileConfirmationSource.version||!result.typing||!Array.isArray(result.teams)) {
          throw new Error("Danh sách phân đội chưa khớp bản dữ liệu đang mở.");
        }
        if (!request.signal.aborted) setPlan(result);
      }).catch(async ()=>{
        if (request.signal.aborted) return;
        try {
          const job=planCatalogInBrowser(data);
          cancel=job.cancel;
          const result=await job.result;
          if (!request.signal.aborted) setPlan(result);
        } catch (problem) {
          if (!request.signal.aborted) setError(problem instanceof Error?problem.message:"Không ghép được đội.");
        }
      });
    return ()=>{request.abort();cancel?.();};
  },[rosterKey]);

  const term=fold(query).trim();
  const filtered=plan?.teams.map((team,index)=>({team,number:index+1})).filter(({team})=>
    team.ids.some(id=>{
      const profile=profiles.get(id)!;
      return [profile.name,profile.stage,...profile.aliases,...profile.types,...plan.typing[id].types].some(name=>fold(name).includes(term));
    }));
  return <>
    <header className="page-heading"><h1>Phân đội Pokémon</h1>
      <p>Giữ các cặp có kỹ năng liên kết, ưu tiên đồng đội nhận buff đúng hệ và Pokémon chưa có đội.</p>
      <a className="text-button" href="#team-rank">Xem bảng điểm vòng tròn</a></header>
    {error&&<p className="notice" role="alert">{error}</p>}
    {!plan&&!error&&<p role="status">Đang tải danh sách phân đội…</p>}
    {plan&&<>
      <section className="panel pad roster-intro">
        <div><strong>{plan.rosterSize} Pokémon · {plan.teams.length} đội · {plan.loans} lượt mượn</strong>
          <p className="muted">Đã có hệ cho {plan.rosterSize-plan.unknownTypes}/{plan.rosterSize} Pokémon. Hệ gốc là hệ tham chiếu.</p></div>
        <label className="field">Tìm theo Pokémon hoặc hệ<input value={query} onChange={e=>setQuery(e.target.value)}
          placeholder="Ví dụ Ho-Oh hoặc Điện"/></label>
      </section>
      <p className="muted spaced" aria-live="polite">{filtered!.length}/{plan.teams.length} đội</p>
      <div className="roster-results">{filtered!.map(({team,number})=><article className="panel pad roster-card" key={number}>
        <h2>Đội {number}</h2>
        <ul>{team.ids.map(id=>{
          const profile=profiles.get(id)!;
          const borrowed=team.borrowed.find(member=>member.id===id);
          const typing=plan.typing[id];
          const types=profile.confirmation ? profile.types : typing.types;
          return <li key={id}><a href={`#dex/${id}`}>{profile.name}</a><small className="muted">{profile.stage}</small>
            <small className="muted">{types.join("/")||"Hệ chưa xác nhận"}
              {typing.basis==="species"&&<> · <a href={typing.reference}>Hệ gốc</a></>}</small>
            {borrowed&&<small className="roster-loan">Mượn từ đội {borrowed.from}</small>}</li>;
        })}</ul>
        {team.sharedTypes.length>0&&<p className="muted">Hệ chung: {team.sharedTypes.join(", ")}.</p>}
        {team.evidence.length===0 ? (
          team.sharedTypes.length===0&&<p className="muted">Ghép theo vai trò và độ phủ đòn.</p>
        ) : (
          <details><summary>Lý do ghép đội</summary><ul className="roster-evidence">{team.evidence.map((entry,i)=>
            <li key={i}>
              <strong>{evidenceLabel[entry.kind]} · {profiles.get(entry.from)!.name} → {profiles.get(entry.to)!.name}</strong>
              <p>{entry.text}</p><a className="text-button" href={sourcePath(entry.source)}>Xem nguồn · dòng {entry.source.line}</a>
            </li>)}</ul></details>
        )}
      </article>)}</div>
      {!filtered!.length&&<p className="empty">Không tìm thấy đội phù hợp.</p>}
    </>}
  </>;
}
