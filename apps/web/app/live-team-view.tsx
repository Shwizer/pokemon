"use client";

import { displayPokemonName, displayCombatText } from "./display-terms";
import { useEffect, useRef, useState } from "react";
import type { Catalog } from "./data";
import { useLiveSetup } from "./live-setup";
import { GearFields } from "./gear-fields";
import { liveDataHash, prepareLineups, type LiveTeam, type TournamentMode } from "./research/unified/live-model";
import { LEAGUE_ENGINE, leagueEligibility } from "./research/game/league";
import { optimizeInWorker } from "./research/unified/live-pool";
import { teamSynergies, typedAssists } from "./research/unified/team-synergy";
import { loadCatalog, saveLiveTeams } from "./storage";

export function LiveTeamView({data,onCatalog}:{data:Catalog;onCatalog:(data:Catalog)=>void}) {
  const {roster,referenceOnly,setup,error:loadError}=useLiveSetup(data);
  const [teams,setTeams]=useState<LiveTeam[]>();
  const [savedHash,setSavedHash]=useState("");
  const [mode,setMode]=useState<TournamentMode>("dex");
  const [error,setError]=useState("");
  const [status,setStatus]=useState("");
  const [busy,setBusy]=useState(false);
  const work=useRef<{stop?:()=>void}|null>(null);
  useEffect(()=>{
    if (!setup) return;
    setTeams(setup.saved?.teams??setup.initial);
    setMode(setup.saved?.mode??"dex");
    setSavedHash(setup.saved?(setup.saved.engine===LEAGUE_ENGINE?setup.saved.dataHash:"outdated"):setup.hash);
  },[setup]);
  useEffect(()=>()=>{const job=work.current;work.current=null;job?.stop?.();},[]);

  const available=new Map(roster.map(profile=>[profile.id,profile]));
  const excluded=data.profiles.filter(profile=>!profile.archiveOnly&&leagueEligibility(profile));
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
      const targetMode=reset?"dex":mode;
      prepareLineups(selected,roster,targetMode);
      let description="";
      if (optimize) {
        const runner=optimizeInWorker(selected,roster,targetMode);
        job.stop=runner.stop;
        const result=await runner.result;
        if (work.current!==job) return;
        selected=result.teams;
        description=` ${result.games} trận, sàng lọc ${result.screened} phương án, đối chứng ${result.confirmed}, giữ ${result.swaps} lượt cải thiện.`;
      }
      await saveLiveTeams({id:"teams",dataHash:hash,engine:LEAGUE_ENGINE,teams:selected,mode:targetMode});
      if (work.current!==job) return;
      setTeams(selected);setSavedHash(hash);setMode(targetMode);setStatus(`Đã chốt đội hình.${description}`);
    } catch (problem) {
      if (work.current===job&&!(problem instanceof DOMException&&problem.name==="AbortError"))
        setError(problem instanceof Error?problem.message:String(problem));
    } finally {
      if (work.current===job) {work.current=null;setBusy(false);}
    }
  }
  return <>
    <header className="page-heading"><h1>Quản lý đội hình</h1><p>Chốt đội 3v3 để dùng trong benchmark.</p></header>
    <section className="panel pad">
      <p><strong>{roster.length} dạng chạy được trong lõi game {LEAGUE_ENGINE}</strong> · {excluded.length} dạng chưa chạy được</p>
      <p className="muted">Tối ưu đội hình chấm điểm bằng trận trong lõi game (AI của game, Cộng hưởng theo game, đạo cụ theo build) với các đội tham chiếu.</p>
      <details><summary>Các dạng chưa chạy được trong lõi game</summary><ul className="readable">
        {excluded.map(profile=><li key={profile.id}><a href={`#dex/${profile.id}`}>{displayPokemonName(profile.name)}</a> · {leagueEligibility(profile)}</li>)}
      </ul></details>
      <label className="field spaced">Chế độ giải<select value={mode} disabled={busy||!setup||!teams} onChange={e=>{
        setMode(e.target.value==="custom"?"custom":"dex");setStatus("");setError("");
      }}><option value="dex">Toàn Pokédex đủ điều kiện</option><option value="custom">Giải đấu tùy chỉnh</option></select></label>
      <p className="muted">{mode==="dex"?"Mỗi Pokémon có một đội chính. Chỉ đội cuối mượn thành viên nếu thiếu.":"Chọn các đội cần so sánh. Một Pokémon có thể xuất hiện ở nhiều đội."}</p>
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
          if (!id||mode==="custom") return undefined;
          const home=homes.get(id);
          if (!home) homes.set(id,team.name);
          return home;
        });
        const links=teamSynergies(team.members);
        const assists=typedAssists(team.members.flatMap(id=>available.get(id)??[]));
        return <section className="panel pad" key={team.id}>
          <label className="field">Tên đội<input disabled={busy} value={team.name} onChange={e=>update(team.id,{name:e.target.value})}/></label>
          <label><input type="checkbox" disabled={busy} checked={team.locked} onChange={e=>update(team.id,{locked:e.target.checked})}/> Khóa đội khi tối ưu</label>
          <ol className="readable">{team.members.map((id,i)=><li key={i}>
            <label className="field">Pokémon {i+1}<select disabled={busy} value={id} onChange={e=>{
              const gear={...team.gear};
              delete gear[id];
              update(team.id,{members:team.members.map((value,j)=>i===j?e.target.value:value),
                lockedMembers:team.lockedMembers.filter(value=>value!==id),gear});
            }}>
              <option value="">Chọn Pokémon</option>
              {id&&!available.has(id)&&<option value={id}>{id} · Chưa đủ điều kiện</option>}
              {roster.filter(p=>p.id===id||!team.members.includes(p.id)).map(profile=><option key={profile.id} value={profile.id}>{displayPokemonName(profile.name)}</option>)}
            </select></label>
            {id&&<details><summary>Đạo cụ và khuếch đại</summary>
              <GearFields profile={id} build={team.gear?.[id]} disabled={busy} onChange={build=>{
                const gear={...team.gear};
                if (build) gear[id]=build;
                else delete gear[id];
                update(team.id,{gear});
              }}/>
            </details>}
            <label><input type="checkbox" disabled={busy||!id} checked={team.lockedMembers.includes(id)} onChange={e=>update(team.id,{
              lockedMembers:e.target.checked?[...team.lockedMembers,id]:team.lockedMembers.filter(value=>value!==id),
            })}/> Khóa Pokémon khi tối ưu</label>
            {borrowed[i]&&<p className="roster-loan">Mượn từ {borrowed[i]}</p>}
          </li>)}</ol>
          {(links.length>0||assists.length>0)&&<details><summary>Hiệp đồng có trong hồ sơ</summary><ul className="readable">
            {links.map(link=><li key={link.rules}>{link.rules} · {displayCombatText(link.effect)}</li>)}
            {assists.map(link=><li key={link.rule}>{link.rule} · {displayCombatText(link.effect)}</li>)}</ul></details>}
          <button className="text-button" disabled={busy} onClick={()=>change(teams.filter(row=>row.id!==team.id))}>Xóa đội</button>
        </section>;
      })}</div>
    </>}
  </>;
}
