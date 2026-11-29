"use client";

import { useEffect, useRef, useState } from "react";
import type { Catalog } from "./data";
import { useLiveSetup } from "./live-setup";
import { eligibility, LIVE_ENGINE, liveDataHash, prepareLineups, type LiveTeam } from "./research/unified/live-model";
import { optimizeInWorker } from "./research/unified/live-pool";
import { teamSynergies } from "./research/unified/team-synergy";
import { loadCatalog, saveLiveTeams } from "./storage";

export function LiveTeamView({data,onCatalog}:{data:Catalog;onCatalog:(data:Catalog)=>void}) {
  const {roster,setup,error:loadError}=useLiveSetup(data);
  const [teams,setTeams]=useState<LiveTeam[]>();
  const [savedHash,setSavedHash]=useState("");
  const [error,setError]=useState("");
  const [status,setStatus]=useState("");
  const [busy,setBusy]=useState(false);
  const work=useRef<{stop?:()=>void}|null>(null);
  useEffect(()=>{
    if (!setup) return;
    setTeams(setup.saved?.teams??setup.initial);
    setSavedHash(setup.saved?(setup.saved.engine===LIVE_ENGINE?setup.saved.dataHash:"outdated"):setup.hash);
  },[setup]);
  useEffect(()=>()=>{const job=work.current;work.current=null;job?.stop?.();},[]);

  const available=new Map(roster.map(profile=>[profile.id,profile]));
  const excluded=data.profiles.filter(profile=>!profile.archiveOnly&&eligibility(profile));
  const homes=new Map<string,string>();
  const stale=Boolean(setup&&savedHash&&setup.hash!==savedHash);
  function change(next:LiveTeam[]) {setTeams(next);setStatus("");setError("");}
  function update(id:string,patch:Partial<LiveTeam>) {
    change(teams!.map(team=>team.id===id?{...team,...patch}:team));
  }
  async function submit(optimize:boolean,reset=false) {
    if (!setup||!teams||work.current) return;
    const job:{stop?:()=>void}={};
    work.current=job;
    setBusy(true);setError("");setStatus("");
    try {
      const fresh=await loadCatalog(true);
      const hash=await liveDataHash(fresh);
      if (work.current!==job) return;
      if (hash!==setup.hash) {onCatalog(fresh);throw new Error("Pokédex đã thay đổi. Kiểm tra lại đội hình.");}
      let selected=reset?setup.initial:teams;
      prepareLineups(selected,roster);
      let description="";
      if (optimize) {
        const runner=optimizeInWorker(selected,roster);
        job.stop=runner.stop;
        const result=await runner.result;
        if (work.current!==job) return;
        selected=result.teams;
        description=` Đã thử ${result.games} trận đối chứng, giữ ${result.swaps} lượt hoán đổi.`;
      }
      await saveLiveTeams({id:"teams",dataHash:hash,engine:LIVE_ENGINE,teams:selected});
      if (work.current!==job) return;
      setTeams(selected);setSavedHash(hash);setStatus(`Đã chốt đội hình.${description}`);
    } catch (problem) {
      if (work.current===job&&!(problem instanceof DOMException&&problem.name==="AbortError"))
        setError(problem instanceof Error?problem.message:String(problem));
    } finally {
      if (work.current===job) {work.current=null;setBusy(false);}
    }
  }
  return <>
    <header className="page-heading"><h1>Quản lý đội hình</h1><p>Chốt đội 3v3 để dùng trong benchmark. Mỗi Pokémon có một đội chính.</p></header>
    <section className="panel pad">
      <p><strong>{roster.length} dạng đủ điều kiện mô phỏng tham chiếu</strong> · {excluded.length} dạng chưa thực thi</p>
      <details><summary>Các dạng chưa đủ coverage</summary><ul className="readable">
        {excluded.map(profile=><li key={profile.id}><a href={`#dex/${profile.id}`}>{profile.name}</a> · {eligibility(profile)}</li>)}
      </ul></details>
      <div className="actions">
        <button className="primary" disabled={!teams||!setup||busy} onClick={()=>void submit(true)}>Tối ưu đội hình</button>
        <button className="secondary" disabled={!teams||!setup||busy} onClick={()=>void submit(false)}>Chốt đội hình</button>
        <button className="secondary" disabled={!teams||!setup||busy} onClick={()=>void submit(false,true)}>Khôi phục đội tự động</button>
        {busy&&<button className="secondary" onClick={()=>{
          const job=work.current;work.current=null;job?.stop?.();setBusy(false);
        }}>Dừng tác vụ</button>}
        <a href="#team-rank">Mở Benchmark & Ranking</a>
      </div>
      {stale&&<p className="notice">Dữ liệu đã thay đổi. Đánh giá lại và chốt đội trước khi benchmark.</p>}
      {busy&&<p role="status">Đang xử lý đội hình…</p>}
      {status&&<p role="status">{status}</p>}
      {(error||loadError)&&<p role="alert" className="notice">{error||loadError}</p>}
    </section>
    {setup&&teams&&<>
      <div className="actions"><button className="secondary" disabled={busy} onClick={()=>change([...teams,
        {id:crypto.randomUUID(),name:`Đội ${teams.length+1}`,members:["","",""],locked:false,lockedMembers:[]}])}>Tạo đội</button></div>
      <div className="roster-results spaced">{teams.map(team=>{
        const borrowed=team.members.map(id=>{
          if (!id) return undefined;
          const home=homes.get(id);
          if (!home) homes.set(id,team.name);
          return home;
        });
        const links=teamSynergies(team.members);
        return <section className="panel pad" key={team.id}>
          <label className="field">Tên đội<input disabled={busy} value={team.name} onChange={e=>update(team.id,{name:e.target.value})}/></label>
          <label><input type="checkbox" disabled={busy} checked={team.locked} onChange={e=>update(team.id,{locked:e.target.checked})}/> Khóa đội khi tối ưu</label>
          <ol className="readable">{team.members.map((id,i)=><li key={i}>
            <label className="field">Pokémon {i+1}<select disabled={busy} value={id} onChange={e=>update(team.id,{
              members:team.members.map((value,j)=>i===j?e.target.value:value),
              lockedMembers:team.lockedMembers.filter(value=>value!==id),
            })}>
              <option value="">Chọn Pokémon</option>
              {id&&!available.has(id)&&<option value={id}>{id} · Chưa đủ điều kiện</option>}
              {roster.filter(p=>p.id===id||!team.members.includes(p.id)).map(profile=><option key={profile.id} value={profile.id}>{profile.name}</option>)}
            </select></label>
            <label><input type="checkbox" disabled={busy||!id} checked={team.lockedMembers.includes(id)} onChange={e=>update(team.id,{
              lockedMembers:e.target.checked?[...team.lockedMembers,id]:team.lockedMembers.filter(value=>value!==id),
            })}/> Khóa Pokémon khi tối ưu</label>
            {borrowed[i]&&<p className="roster-loan">Mượn từ {borrowed[i]}</p>}
          </li>)}</ol>
          {!!links.length&&<details><summary>Hiệp đồng có trong hồ sơ</summary><ul className="readable">
            {links.map(link=><li key={link.rules}>{link.rules} · {link.effect}</li>)}</ul></details>}
          <button className="text-button" disabled={busy} onClick={()=>change(teams.filter(row=>row.id!==team.id))}>Xóa đội</button>
        </section>;
      })}</div>
    </>}
  </>;
}
