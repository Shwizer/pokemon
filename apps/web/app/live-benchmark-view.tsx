"use client";

import { displayPokemonName } from "./display-terms";
import { useEffect, useRef, useState } from "react";
import { number, type Catalog } from "./data";
import { useLiveSetup } from "./live-setup";
import { amplifiers, equipment } from "./research/unified/equipment";
import { checkpointMatches, leagueResults, makeCheckpoint, MAX_PAIR_GAMES, type LiveCheckpoint } from "./research/unified/live-bench";
import { DEFAULT_PAIR_GAMES, DEFAULT_SEED, LIVE_ENGINE, LIVE_LIMITS, liveDataHash, lineupKey, prepareLineups } from "./research/unified/live-model";
import { researchModel } from "./research/unified/research-model";
import { MAX_WORKERS, startLeaguePool, suggestedWorkers } from "./research/unified/live-pool";
import { discardLiveCheckpoint, loadCatalog, readLiveCheckpoint, readLiveTeams, saveLiveCheckpoint } from "./storage";

type Running={stop?:()=>void;result?:Promise<LiveCheckpoint>};
const percent=(wins:number,total:number)=>`${number(total?100*wins/total:0)}%`;
const duration=(seconds:number)=>`${Math.floor(seconds/60)} phút ${Math.floor(seconds%60)} giây`;

type ViewProps={data:Catalog;onCatalog:(data:Catalog)=>void};
export function LiveBenchmarkView(props:ViewProps) {
  const [solo,setSolo]=useState(false);
  return <>
    <div className="segmented" aria-label="Thể thức benchmark">
      <button className={!solo?"active":""} aria-pressed={!solo} onClick={()=>setSolo(false)}>Đội hình 3v3</button>
      <button className={solo?"active":""} aria-pressed={solo} onClick={()=>setSolo(true)}>Cá nhân 1v1</button>
    </div>
    <p className="muted">Đổi thể thức sẽ tạm dừng lần chạy hiện tại. Hai giải lưu checkpoint riêng.</p>
    <BenchmarkLeague key={solo?"solo":"team"} {...props} solo={solo}/>
  </>;
}
function BenchmarkLeague({data,onCatalog,solo}:ViewProps&{solo:boolean}) {
  const {roster,referenceOnly,researchReady,setup,error:loadError,replaceSaved}=useLiveSetup(data,solo);
  const checkpointId=solo?"benchmark-solo":"benchmark";
  const [checkpoint,setCheckpoint]=useState<LiveCheckpoint>();
  const [loaded,setLoaded]=useState(false);
  const [gamesPerPair,setGames]=useState(DEFAULT_PAIR_GAMES);
  const [seed,setSeed]=useState(DEFAULT_SEED);
  const [workers,setWorkers]=useState(1);
  const [actualWorkers,setActualWorkers]=useState(0);
  const [running,setRunning]=useState(false);
  const [clock,setClock]=useState<{when:number;base:number}>();
  const [elapsed,setElapsed]=useState(0);
  const [error,setError]=useState("");
  const [status,setStatus]=useState("");
  const [selected,setSelected]=useState<[string,string]>();
  const active=useRef<Running|null>(null);
  useEffect(()=>{
    let mounted=true;
    setWorkers(suggestedWorkers());
    void readLiveCheckpoint(checkpointId).then(value=>{if (mounted) {setCheckpoint(value);setLoaded(true);}})
      .catch(problem=>{if (mounted) setError(problem instanceof Error?problem.message:String(problem));});
    return ()=>{mounted=false;const job=active.current;active.current=null;job?.stop?.();};
  },[checkpointId]);
  useEffect(()=>{
    if (!clock) return;
    const timer=setInterval(()=>setElapsed(clock.base+performance.now()-clock.when),1000);
    return ()=>clearInterval(timer);
  },[clock]);

  const teams=solo?setup?.initial:setup?.saved?.teams??setup?.initial;
  const mode=solo?"solo":setup?.saved?.mode??"dex";
  const staleTeams=Boolean(!solo&&setup?.saved&&(setup.saved.dataHash!==setup.hash||setup.saved.engine!==LIVE_ENGINE));
  const valid=setup&&teams&&!staleTeams&&checkpoint&&checkpointMatches(checkpoint,setup.hash,teams,mode)?checkpoint:undefined;
  const results=valid?leagueResults(valid):undefined;
  const teamCount=teams?.length??0;
  const pairs=teamCount*(teamCount-1)/2;
  const total=pairs*(valid?.options.gamesPerPair??gamesPerPair);
  const completed=valid?.completed??0;
  const seconds=(running?elapsed:valid?.activeMs??0)/1000;
  const rate=seconds>0&&completed>0?completed/seconds:0;

  async function start(resume:boolean) {
    if (!setup||!teams||teams.length<2||staleTeams||active.current||!loaded) return;
    const job:Running={};
    active.current=job;
    setRunning(true);setError("");setStatus("");setSelected(undefined);setActualWorkers(0);
    try {
      const fresh=await loadCatalog(true);
      const currentHash=await liveDataHash(fresh);
      if (active.current!==job) return;
      if (currentHash!==setup.hash) {onCatalog(fresh);throw new Error("Pokédex đã thay đổi. Kiểm tra lại đội hình trước khi chạy.");}
      if (!solo) {
      const latest=await readLiveTeams();
      if (active.current!==job) return;
      if (latest&&(latest.dataHash!==currentHash||latest.engine!==LIVE_ENGINE)||(latest?.mode??"dex")!==mode||
          lineupKey(latest?.teams??setup.initial)!==lineupKey(teams)) {
        replaceSaved(latest);
        throw new Error("Đội hình đã thay đổi. Kiểm tra các đội trước khi chạy.");
      }
      }
      prepareLineups(teams,roster,mode);
      const saved=resume?await readLiveCheckpoint(checkpointId):undefined;
      if (active.current!==job) return;
      if (resume&&(!saved||!checkpointMatches(saved,currentHash,teams,mode))) throw new Error("Checkpoint đã hết hiệu lực. Hãy chạy mới.");
      const next=saved??makeCheckpoint(crypto.randomUUID(),currentHash,teams,{gamesPerPair,seed,mode});
      if (!saved) await saveLiveCheckpoint(next);
      if (active.current!==job) return;
      setCheckpoint(next);setElapsed(next.activeMs);setClock({base:next.activeMs,when:performance.now()});
      const runner=startLeaguePool(next,roster,workers,(value,count)=>{
        if (active.current!==job) return;
        setActualWorkers(count);setCheckpoint(value);
      });
      job.stop=runner.stop;job.result=runner.result;
      const end=await runner.result;
      if (active.current!==job) return;
      setCheckpoint(end);
      setStatus(leagueResults(end)?"Benchmark đã hoàn thành.":"Đã tạm dừng. Có thể tiếp tục từ checkpoint.");
    } catch (problem) {
      if (active.current===job) setError(problem instanceof Error?problem.message:String(problem));
    } finally {
      if (active.current===job) {active.current=null;setRunning(false);setClock(undefined);}
    }
  }

  async function cancel() {
    const job=active.current;
    active.current=null;
    job?.stop?.();
    try {
      await job?.result?.catch(()=>{});
      if (valid) await discardLiveCheckpoint(valid.runId,checkpointId);
      setCheckpoint(undefined);setStatus("Đã hủy benchmark.");setError("");
    } catch (problem) {setError(problem instanceof Error?problem.message:String(problem));}
    finally {setRunning(false);setClock(undefined);}
  }

  const ready=Boolean(setup&&teams&&teams.length>=2&&loaded&&!staleTeams);
  const canResume=Boolean(valid&&!results);
  return <>
    <header className="page-heading"><h1>Benchmark &amp; Ranking</h1>
      <p>{solo?"Đấu vòng tròn cá nhân 1v1, không có đồng đội hoặc đạo cụ/khuếch đại.":"Đấu vòng tròn giữa các đội đã chốt."} Thắng 3 điểm, hòa 1 điểm, thua 0 điểm.</p></header>
    <section className="panel pad">
      <p><strong>Unified {LIVE_ENGINE}</strong> · {roster.length} Pokémon đủ điều kiện · {teamCount} {solo?"đấu sĩ":"đội"} · {number(pairs)} cặp</p>
      <p>{solo?"Solo toàn roster đủ điều kiện":mode==="custom"?"Giải đấu tùy chỉnh":"Toàn Pokédex đủ điều kiện"} · AI Chiến thuật</p>
      {referenceOnly&&<p className="notice"><strong>Giải tham chiếu · {roster.length} dạng Level 1</strong>. Benchmark chính đang khóa vì cần hồ sơ Level 2 ({researchReady} hiện có).</p>}
      <p className="muted">Cấu hình {researchModel.version} · F₀ = {researchModel.f0}, r = {researchModel.r*100}%, k = {researchModel.kLabel} · {researchModel.verification} trong game.</p>
      {referenceOnly&&<p className="muted">Nộ theo mô hình, xác suất Chính xác/Né thường chưa định lượng. {solo?"Không dùng đạo cụ/khuếch đại.":"Đạo cụ chỉ áp dụng theo build đã chọn."} Mỗi seed chạy hai trận đảo phe.</p>}
      <p className="muted">Kết quả mô phỏng tham chiếu. Độ chính xác game còn chờ nghiệm thu.</p>
      <p className="muted">{data.profiles.filter(p=>!p.archiveOnly).length-roster.length} dạng chưa có triển khai combat dùng được. <a href="#team">Xem coverage và đội hình</a></p>
      <details><summary>Giới hạn của mô phỏng</summary><ul className="readable">{LIVE_LIMITS.map(note=><li key={note}>{note}</li>)}</ul></details>
      <div className="split three spaced">
        <label className="field">Số trận mỗi cặp<input type="number" min="2" max={MAX_PAIR_GAMES} step="2" disabled={running}
          value={gamesPerPair} onChange={e=>setGames(Number(e.target.value))}/></label>
        <label className="field">Seed<input type="number" min="0" max={0x7fffffff} disabled={running}
          value={seed} onChange={e=>setSeed(Number(e.target.value))}/></label>
        <label className="field">Số worker<input type="number" min="1" max={MAX_WORKERS} disabled={running}
          value={workers} onChange={e=>setWorkers(Number(e.target.value))}/></label>
      </div>
      <p>{number(pairs*gamesPerPair)} trận theo cấu hình mới · Mỗi seed đấu hai lượt đảo phe và ưu tiên hòa Speed mở màn.</p>
      {pairs*gamesPerPair>=100000&&<p className="notice">Khối lượng lớn có thể dùng nhiều CPU và pin. Bạn có thể tạm dừng.</p>}
      <div className="actions">
        {!solo&&<a className="secondary" href="#team">Tối ưu đội hình</a>}
        <button className="primary" disabled={!ready||running} onClick={()=>void start(false)}>Chạy Benchmark</button>
        {running&&<button className="secondary" disabled={!valid} onClick={()=>active.current?.stop?.()}>Tạm dừng</button>}
        {!running&&canResume&&<button className="primary" onClick={()=>void start(true)}>Tiếp tục</button>}
        {canResume&&<button className="secondary" disabled={running&&!active.current?.result} onClick={()=>void cancel()}>Hủy benchmark</button>}
      </div>
      {valid&&<div className="spaced">
        <progress max={total} value={completed} aria-label="Tiến độ benchmark"/>
        <p>{number(completed)}/{number(total)} trận · Còn {number(total-completed)} trận · {valid.options.gamesPerPair} trận/cặp · Seed {valid.options.seed}</p>
        <p className="muted">{running&&actualWorkers>0?`${actualWorkers} worker · `:""}Đã chạy {duration(seconds)}
          {rate>0&&` · ${number(rate)} trận/giây`}{running&&rate>0&&completed<total&&` · Còn khoảng ${duration((total-completed)/rate)}`}</p>
      </div>}
      {staleTeams&&<p className="notice">Dữ liệu đã thay đổi. Đánh giá lại và chốt đội hình trước khi chạy.</p>}
      {checkpoint&&!valid&&setup&&<p className="notice">Benchmark đã hết hiệu lực vì dữ liệu, đội hình hoặc engine thay đổi. Hãy chạy mới.</p>}
      {!checkpoint&&loaded&&!running&&<p>Chưa benchmark.</p>}
      {status&&<p role="status">{status}</p>}
      {(loadError||error)&&<p className="notice" role="alert">{loadError||error}</p>}
    </section>
    {valid&&results&&<LeagueTables data={data} checkpoint={valid} results={results} selected={selected} select={setSelected}/>}
  </>;
}

function LeagueTables({data,checkpoint,results,selected,select}:{
  data:Catalog;checkpoint:LiveCheckpoint;results:NonNullable<ReturnType<typeof leagueResults>>;
  selected?:[string,string];select:(pair:[string,string])=>void;
}) {
  const solo=checkpoint.options.mode==="solo";
  const teams=checkpoint.teams;
  const lookup=new Map(teams.map(team=>[team.id,team]));
  const profiles=new Map(data.profiles.map(profile=>[profile.id,displayPokemonName(profile.name)]));
  const matches=new Map(results.matches.flatMap(match=>[
    [JSON.stringify([match.a,match.b]),{...match,wins:match.aWins,losses:match.bWins,first:match.firstA,priority:match.tieA,otherPriority:match.tieB}],
    [JSON.stringify([match.b,match.a]),{...match,wins:match.bWins,losses:match.aWins,first:match.firstB,priority:match.tieB,otherPriority:match.tieA}],
  ]));
  const detail=selected?matches.get(JSON.stringify(selected)):undefined;
  return <>
    <section className="panel pad spaced"><h2>{solo?"Ranking cá nhân 1v1":"Bảng điểm"}</h2>
      <details><summary>Cấu hình build đã chốt</summary><ul className="readable">{teams.map(team=><li key={team.id}>
        {team.name} · {Object.entries(team.gear??{}).map(([id,build])=>
          `${profiles.get(id)}: ${equipment[build.item].name}${build.amplifier?" / "+amplifiers[build.amplifier]:""}`
        ).join(" · ")||"Không dùng đạo cụ/khuếch đại"}
      </li>)}</ul></details>
      <div className="table-wrap"><table aria-label="Bảng điểm vòng tròn"><thead><tr>
        {["Hạng",...(solo?["Pokémon"]:["Đội","Ba Pokémon"]),"Trận","Thắng","Hòa","Thua","Tỷ lệ thắng","Điểm"].map(label=><th scope="col" key={label}>{label}</th>)}
      </tr></thead><tbody>{results.standings.map(row=>{
        const team=lookup.get(row.id)!;
        return <tr key={row.id}><td>{row.rank}</td><th scope="row">{solo?<a href={`#dex/${team.members[0]}`}>{team.name}</a>:team.name}</th>{!solo&&<td>{team.members.map((id,i)=>
          <span key={id}>{i>0&&" · "}<a href={`#dex/${id}`}>{profiles.get(id)}</a></span>)}</td>}
          <td>{number(row.played)}</td><td>{number(row.wins)}</td><td>{number(row.draws)}</td><td>{number(row.losses)}</td>
          <td>{number(row.winRate*100)}%</td><td><strong>{number(row.points)}</strong></td></tr>;
      })}</tbody></table></div>
    </section>
    <section className="panel pad spaced"><h2>Ma trận đối đầu</h2>
      <p className="muted">Thắng / hòa / thua tính theo {solo?"Pokémon":"đội"} ở hàng. Chọn một ô để xem chi tiết.</p>
      <div className="table-wrap"><table aria-label="Ma trận tỷ lệ thắng"><thead><tr><th scope="col">{solo?"Pokémon":"Đội"}</th>
        {teams.map(team=><th scope="col" key={team.id}>{team.name}</th>)}</tr></thead>
        <tbody>{teams.map(a=><tr key={a.id}><th scope="row">{a.name}</th>{teams.map(b=>{
          const match=matches.get(JSON.stringify([a.id,b.id]));
          const count=checkpoint.options.gamesPerPair;
          return <td key={b.id}>{match?<button className="text-button" onClick={()=>select([a.id,b.id])} aria-label={`${a.name} gặp ${b.name}`}>
            {percent(match.wins,count)} / {percent(match.draws,count)} / {percent(match.losses,count)}<br/>{number(count)} trận
          </button>:"—"}</td>;
        })}</tr>)}</tbody></table></div>
      {detail&&selected&&<div className="record pad spaced" aria-live="polite">
        <h3>{lookup.get(selected[0])!.name} gặp {lookup.get(selected[1])!.name}</h3>
        <p>Thắng {number(detail.wins)} · Hòa {number(detail.draws)} · Thua {number(detail.losses)} · {number(detail.meanActions)} hành động/trận</p>
        <p>{solo?"Pokémon":"Đội"} ở hàng đi trước {number(detail.first)} trận. Số lần được ưu tiên khi hòa Speed mở màn {number(detail.priority)} / {number(detail.otherPriority)}.</p>
        <p>{number(detail.timeouts)} trận còn cả hai phe khi dừng, được tính hòa.</p>
      </div>}
    </section>
  </>;
}
