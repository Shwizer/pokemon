"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { fold, number, type Catalog } from "./data";
import type { CatalogLeague } from "./research/catalog-league";
import { catalogLeagueSettings, catalogRosterKey } from "./research/catalog-league-config";
import { rankCatalogInBrowser } from "./research/client";
import { loadCatalog } from "./storage";

const prefix=process.env.NEXT_PUBLIC_BASE_PATH??"";
const storageKey="pokeland-catalog-league";

function compatible(value:CatalogLeague|null,key:string) {
  return value?.official===false&&value.version===catalogLeagueSettings.version&&value.rosterKey===key&&
    Array.isArray(value.standings)&&value.standings.length>=2;
}

function cachedLeague(key:string) {
  try {
    const value=JSON.parse(localStorage.getItem(storageKey)??"null") as CatalogLeague|null;
    if (compatible(value,key)) return value!;
  } catch {
    // The published result and the worker are still available without browser storage.
  }
}

type ActiveRun={cancel?:()=>void};

export function CatalogRankingView({data,onCatalog}:{data:Catalog;onCatalog:(catalog:Catalog)=>void}) {
  const rosterKey=useMemo(()=>catalogRosterKey(data),[data]);
  const profiles=useMemo(()=>new Map(data.profiles.map(profile=>[profile.id,profile])),[data.profiles]);
  const [report,setReport]=useState<CatalogLeague>();
  const [checkedKey,setCheckedKey]=useState("");
  const [query,setQuery]=useState("");
  const [progress,setProgress]=useState<{completed:number;total:number}>();
  const [error,setError]=useState("");
  const [feedback,setFeedback]=useState("");
  const active=useRef<ActiveRun|null>(null);
  const current=report?.rosterKey===rosterKey?report:undefined;

  useEffect(()=>{
    const saved=cachedLeague(rosterKey);
    if (saved) {
      setReport(previous=>previous?.rosterKey===rosterKey?previous:saved);
      setCheckedKey(rosterKey);
      return;
    }
    const request=new AbortController();
    void fetch(`${prefix}/catalog/catalog-league-v1.json`,{signal:request.signal}).then(async response=>{
      if (!response.ok) return;
      const published:CatalogLeague=await response.json();
      if (!request.signal.aborted&&compatible(published,rosterKey)) {
        setReport(previous=>previous?.rosterKey===rosterKey?previous:published);
      }
    }).catch(()=>{}).finally(()=>{
      if (!request.signal.aborted) setCheckedKey(rosterKey);
    });
    return ()=>request.abort();
  },[rosterKey]);
  useEffect(()=>()=>{const job=active.current;active.current=null;job?.cancel?.();},[]);

  async function run() {
    if (active.current) return;
    const job:ActiveRun={};
    active.current=job;
    setError("");setFeedback("");setProgress({completed:0,total:0});
    try {
      const fresh=await loadCatalog(true);
      if (active.current!==job) return;
      onCatalog(fresh);
      const teams=Math.ceil(fresh.profiles.filter(profile=>!profile.archiveOnly).length/3);
      const total=teams*(teams-1)*catalogLeagueSettings.seedsPerPair;
      setProgress({completed:0,total});
      const work=rankCatalogInBrowser(fresh,completed=>{
        if (active.current===job) setProgress({completed,total});
      });
      job.cancel=work.cancel;
      const result=await work.result;
      if (active.current!==job) return;
      try {localStorage.setItem(storageKey,JSON.stringify(result));} catch {}
      setReport(result);
      setFeedback("Đã cập nhật bảng xếp hạng.");
    } catch (problem) {
      if (active.current===job) setError(problem instanceof Error?problem.message:"Không chạy được benchmark.");
    } finally {
      if (active.current===job) {active.current=null;setProgress(undefined);}
    }
  }

  function cancel() {
    const job=active.current;
    active.current=null;
    job?.cancel?.();
    setProgress(undefined);
    setFeedback("Đã dừng benchmark.");
  }

  const term=fold(query).trim();
  const standings=current?.standings.filter(row=>row.ids.some(id=>{
    const profile=profiles.get(id)!;
    return [profile.name,...profile.aliases].some(name=>fold(name).includes(term));
  }));
  return <>
    <header className="page-heading"><h1>Xếp hạng đội hình</h1>
      <p>Mọi đội 3v3 đấu vòng tròn. Thắng 3 điểm, hòa 1 điểm, thua 0 điểm. Bằng điểm thì đồng hạng.</p>
    </header>
    <section className="panel pad spaced">
      <div className="actions">
        <button className="primary" onClick={run} disabled={!!progress}>Chạy lại benchmark</button>
        {progress&&<button className="secondary" onClick={cancel}>Dừng benchmark</button>}
      </div>
      <p className="muted">Benchmark thử nghiệm theo mô hình roster-1.0. Buff, nội tại đội, thời tiết và hồi sinh chưa được mô phỏng đầy đủ.</p>
      {progress&&<>
        <p role="status">{progress.completed
          ?`${number(progress.completed)}/${number(progress.total)} trận`
          :progress.total?"Đang ghép đội và bắt đầu vòng tròn…":"Đang tải Pokédex mới nhất…"}</p>
        <progress max={progress.total||1} value={progress.total?progress.completed:undefined} aria-label="Tiến độ benchmark"/>
      </>}
      {feedback&&<p role="status">{feedback}</p>}
      {error&&<p className="notice" role="alert">{error}</p>}
      {!progress&&!current&&!error&&<p role="status">{checkedKey===rosterKey
        ?"Chưa có điểm cho danh sách hiện tại. Chạy benchmark để tạo bảng xếp hạng."
        :"Đang tải bảng điểm…"}</p>}
    </section>
    {current&&<section className="panel pad spaced">
      <h2>Bảng điểm</h2>
      <p className="muted">{current.rosterSize} Pokémon · {current.standings.length} đội · {number(current.pairs)} cặp · {number(current.games)} trận
        {" · "}{current.gamesPerPair} trận/cặp, đảo phe sau mỗi seed. {current.timeouts>0&&`${number(current.timeouts)} trận chạm giới hạn lượt được tính hòa.`}</p>
      <label className="field">Tìm Pokémon trong bảng điểm<input value={query} onChange={event=>setQuery(event.target.value)}/></label>
      <div className="table-wrap"><table aria-label="Bảng điểm vòng tròn"><thead><tr>
        <th scope="col">Hạng</th><th scope="col">Đội hình</th><th scope="col">Điểm</th><th scope="col">Trận</th>
        <th scope="col">Thắng</th><th scope="col">Hòa</th><th scope="col">Thua</th>
      </tr></thead><tbody>{standings!.map(row=><tr key={row.id}>
        <td>{row.rank}</td>
        <td>{row.ids.map((id,index)=><span key={id}>{index>0&&" · "}<a href={`#dex/${id}`}>{profiles.get(id)!.name}</a>
          {row.borrowed.some(member=>member.id===id)&&<small className="muted"> (mượn)</small>}</span>)}</td>
        <td><strong>{number(row.points)}</strong></td><td>{number(row.played)}</td><td>{number(row.wins)}</td>
        <td>{number(row.draws)}</td><td>{number(row.losses)}</td>
      </tr>)}</tbody></table></div>
      {!standings!.length&&<p className="empty">Không tìm thấy đội phù hợp.</p>}
    </section>}
    <p className="spaced"><a href="#roster">Xem lý do ghép đội</a> · <a href="#team-rank-archive">Benchmark lưu trữ</a></p>
  </>;
}
