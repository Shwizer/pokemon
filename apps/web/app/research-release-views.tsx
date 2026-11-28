"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Heading, Picker } from "./catalog-views";
import { number, type Catalog } from "./data";
import { researchTeamsInBrowser } from "./research/client";
import type { ReleaseStudy } from "./research/unified/release-study";
import teamSynergyAudit from "../public/catalog/team-synergy-audit-v41.json";
import { assignSynergyTeams, teamSynergies } from "./research/unified/team-synergy";
import { assignRankedTeams, type RoundRobin } from "./research/unified/round-robin";
import { mechanicProfiles, releaseProfiles, type ReleaseProfile } from "./research/unified/profiles";
import { teamIds } from "./research/unified/opening";
import { anchorIds, MAX_SWEEP_GAMES, planTeamSearch, researchPolicies, supportedRoster, teamKey, type Anchor, type SearchRequest,
  type SearchResult } from "./research/unified/team-search";
import type { Policy } from "./research/unified/config";

const prefix=process.env.NEXT_PUBLIC_BASE_PATH??"";
const percent=(v:number)=>`${number(v*100)}%`;
const interval=(range:number[])=>range.map(percent).join(" – ");
const signed=(v:number)=>`${v>0?"+":""}${number(v*100)} đ.%`;
const difference=(range:number[])=>range.map(signed).join(" đến ");
const policyName:Record<Policy,string>={tactical:"Chiến thuật",aggressive:"Tấn công",contextual:"Theo trạng thái",random:"Ngẫu nhiên"};
const anchorName:Record<Anchor,string>={paldea:"Paldea",unova:"Unova",galar:"Galar",zygarde:"Zygarde",arceus:"Arceus",necrozma:"Necrozma"};
const titleByMode={optimize:"Tối ưu đội thử nghiệm",sweep:"Quét đội hình thử nghiệm",compare:"So sánh đội hình"} as const;
const coverage="Chưa đủ dữ liệu thực chiến để suy ra sức mạnh. Ranking, tối ưu và quét đội hình chính thức đang khóa.";

function useNames(data:Catalog) {
  return useMemo(()=>new Map(data.profiles.map(p=>[p.id,p.name])),[data.profiles]);
}
function namesFor(ids:readonly string[],names:ReadonlyMap<string,string>) {
  return ids.map(id=>names.get(id)??id).join(" · ");
}

export function TeamResearchView({data,mode}:{data:Catalog;mode:SearchRequest["mode"]}) {
  const names=useNames(data);
  const roster=useMemo(()=>supportedRoster(data.profiles),[data.profiles]);
  const [locked,setLocked]=useState<string[]>([]);
  const [compared,setCompared]=useState<[string[],string[]]>([[...teamIds.necrozma],[...teamIds.galar]]);
  const [opponents,setOpponents]=useState<Anchor[]>(["paldea","galar","arceus"]);
  const [profiles,setProfiles]=useState<ReleaseProfile[]>(["reference-v41"]);
  const [own,setOwn]=useState<Policy>("tactical"),[foe,setFoe]=useState<Policy>("tactical");
  const [cross,setCross]=useState(false);
  const [seed,setSeed]=useState(0),[seedCount,setSeedCount]=useState(mode==="sweep"?2:8);
  const [limit,setLimit]=useState(mode==="sweep"?680:40);
  const [result,setResult]=useState<SearchResult>();
  const [shownProfile,setShownProfile]=useState<ReleaseProfile>("reference-v41");
  const [detail,setDetail]=useState("");
  const [error,setError]=useState("");
  const [running,setRunning]=useState(false),[completed,setCompleted]=useState(0);
  const active=useRef<{cancel:()=>void}|null>(null);
  useEffect(()=>()=>active.current?.cancel(),[]);
  const planRequest=useMemo<SearchRequest>(()=>({mode,locked,compared,opponents,profiles,policies:cross?
    [[own,foe],...researchPolicies.filter(policy=>policy!==own).map(policy=>[policy,foe] as const)]:[[own,foe]],
    seed,seedCount,limit}),[mode,locked,compared,opponents,profiles,cross,own,foe,seed,seedCount,limit]);
  const {expected,eligible,invalid}=useMemo(()=>{
    try {
      const plan=planTeamSearch(roster,planRequest);
      return {expected:plan.games,eligible:plan.qualified,invalid:""};
    } catch(e) {return {expected:0,eligible:0,invalid:(e as Error).message};}
  },[roster,planRequest]);
  async function run(event:FormEvent) {
    event.preventDefault();
    if (invalid||running) return;
    setError("");setCompleted(0);setResult(undefined);setRunning(true);setDetail("");
    try {
      const job=researchTeamsInBrowser(data,planRequest,setCompleted);
      active.current=job;
      const output=await job.result;
      setShownProfile(output.results[0].profile);
      setResult(output);
    } catch(reason) {
      if ((reason as Error).name!=="AbortError") setError((reason as Error).message);
    } finally {active.current=null;setRunning(false);}
  }
  function download() {
    const url=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:"application/json"}));
    const link=document.createElement("a");
    link.href=url;link.download="ket-qua-doi-v41.json";link.click();
    setTimeout(()=>URL.revokeObjectURL(url),0);
  }
  const activeResult=result?.results.find(row=>row.profile===shownProfile);
  const timeouts=activeResult?.ranked.reduce((sum,row)=>sum+row.timeouts,0)??0;
  const focus=activeResult?.ranked.find(row=>row.key===detail);
  return <><Heading title={titleByMode[mode]} description="Chạy Combat Engine ngay trên thiết bị với đội hình, hồ sơ và seed bạn chọn."/>
    <p className="notice">{coverage}</p>
    <form className="panel pad spaced" onSubmit={run}>
      <fieldset disabled={running} className="research-fields">
        <legend>Phạm vi khảo sát</legend>
        {mode==="optimize"&&<fieldset className="research-fields"><legend>Giữ thành viên</legend>
          <div className="research-options">{roster.map(p=><label key={p.id}>
            <input type="checkbox" checked={locked.includes(p.id)} disabled={locked.length===3&&!locked.includes(p.id)}
              onChange={e=>setLocked(e.target.checked?[...locked,p.id]:locked.filter(id=>id!==p.id))}/> {p.name}</label>)}</div>
        </fieldset>}
        {mode==="compare"&&<div className="split">{compared.map((ids,side)=><div key={side} className="team-side">
          <h3>Đội {side===0?"A":"B"}</h3>{ids.map((id,i)=><Picker key={i} profiles={roster} exclude={ids} value={id}
            label={`Đội ${side===0?"A":"B"} · vị trí ${i+1}`} onChange={id=>{
              const copy=compared.map(team=>[...team]) as typeof compared;
              copy[side][i]=id;setCompared(copy);
            }}/>)}</div>)}</div>}
        <fieldset className="research-fields"><legend>Đối thủ tham chiếu</legend>
          <div className="research-options">{anchorIds.map(id=><label key={id}><input type="checkbox" checked={opponents.includes(id)}
            onChange={e=>setOpponents(e.target.checked?anchorIds.filter(item=>item===id||opponents.includes(item)):opponents.filter(item=>item!==id))}/> {anchorName[id]}</label>)}</div>
        </fieldset>
        <fieldset className="research-fields"><legend>Hồ sơ cơ chế</legend>
          <div className="research-options">{releaseProfiles.map(id=><label key={id}><input type="checkbox" checked={profiles.includes(id)}
            disabled={profiles.length===3&&!profiles.includes(id)}
            onChange={e=>setProfiles(e.target.checked?[...profiles,id]:profiles.filter(item=>item!==id))}/> {mechanicProfiles[id].label}</label>)}</div>
        </fieldset>
        <div className="split">
          {[["AI đội khảo sát",own,setOwn],["AI đối thủ",foe,setFoe]].map(([label,value,setter])=>
            <label className="field" key={String(label)}>{String(label)}<select value={String(value)} onChange={e=>(setter as (v:Policy)=>void)(e.target.value as Policy)}>
              {researchPolicies.map(id=><option value={id} key={id}>{policyName[id]}</option>)}</select></label>)}
        </div>
        <label><input type="checkbox" checked={cross} onChange={e=>setCross(e.target.checked)}/> Thử cả bốn AI của đội khảo sát</label>
        <div className="research-options">
          <label className="field">Hạt giống đầu<input type="number" value={seed} min="0" max={2**32-1} required onChange={e=>setSeed(Number(e.target.value))}/></label>
          <label className="field">Số seed<input type="number" value={seedCount} min="2" max="64" required onChange={e=>setSeedCount(Number(e.target.value))}/></label>
          {mode!=="compare"&&<label className="field">Số đội tối đa<input type="number" value={limit} min="1" max="680" required onChange={e=>setLimit(Number(e.target.value))}/></label>}
        </div>
      </fieldset>
      {invalid?<p className="notice" role="status">{invalid}</p>:
        <p>{number(expected)} trận dự kiến, hai chiều, tối đa {number(MAX_SWEEP_GAMES)} trận/lần chạy. {number(eligible)} tổ hợp thỏa bộ lọc.</p>}
      <p className="muted">Nếu giới hạn số đội thấp hơn số tổ hợp, hệ thống lấy mẫu tái lập bằng seed. Giữ bộ chiêu/Pro đã hỗ trợ và đầu tư mặc định.</p>
      <div className="actions"><button className="primary" type="submit" disabled={running||Boolean(invalid)}>Chạy thử nghiệm</button>
        {running&&<button className="secondary" type="button" onClick={()=>active.current?.cancel()}>Hủy</button>}</div>
      {running&&<progress value={completed} max={expected} aria-label="Tiến độ số trận"/>}
      {error&&<p className="notice" role="alert">{error}</p>}
    </form>
    {result&&activeResult&&<section className="panel pad spaced">
      <h2>Kết quả thử nghiệm</h2>
      <p role="status">{number(result.games)} trận · {result.candidates}/{result.qualified} đội · {result.seeds.length} seed.</p>
      <p className="muted">{result.warnings[0]}</p>
      {timeouts>0&&<p className="notice">{timeouts} trận chạm giới hạn 300 hành động ở hồ sơ đang xem và được tính hòa.</p>}
      <div className="actions">
        <label className="field">Kết quả theo hồ sơ<select value={shownProfile} onChange={e=>setShownProfile(e.target.value as ReleaseProfile)}>
          {result.results.map(row=><option value={row.profile} key={row.profile}>{mechanicProfiles[row.profile].label}</option>)}</select></label>
        <button type="button" className="secondary" onClick={download}>Tải kết quả JSON</button>
      </div>
      <p>{mechanicProfiles[shownProfile].assumptions}</p>
      {activeResult.delta&&<p>Chênh B − A · {signed(activeResult.delta.estimate)} · Khoảng mẫu 95% {difference(activeResult.delta.confidence)}.</p>}
      <div className="table-wrap"><table><thead><tr><th>Hạng</th><th>Đội</th><th>Cộng hưởng</th><th>Thắng</th><th>Khoảng mẫu 95%</th><th>Hạng qua hồ sơ</th></tr></thead>
        <tbody>{activeResult.ranked.slice(0,30).map(row=>{
          const ranks=result.results.map(group=>group.ranked.find(item=>item.key===row.key)!.rank);
          const label=result.compared?row.key===teamKey(result.compared[0])?"A · ":"B · ":"";
          return <tr key={row.key}><td>{row.rank}</td><td><button type="button" className="profileName" onClick={()=>setDetail(row.key)}>
            {label}{namesFor(row.ids,names)}</button></td><td>{row.resonant}</td><td>{percent(row.rate)}</td><td>{interval(row.confidence)}</td>
            <td>{Math.min(...ranks)} – {Math.max(...ranks)}</td></tr>;
        })}</tbody></table></div>
      {result.candidates>30&&<p className="muted">Hiển thị 30 đội đầu. Tải JSON để xem toàn bộ nhóm đã chạy.</p>}
      {focus&&<TeamBreakdown opponents={result.opponents} policies={result.policies} row={focus} label={namesFor(focus.ids,names)}/>}
    </section>}
  </>;
}

function TeamBreakdown({opponents,policies,row,label}:{
  opponents:readonly Anchor[];policies:readonly (readonly [Policy,Policy])[];
  row:{byOpponent:number[];byPolicy:number[];bySide:number[]};label:string
}) {
  return <div className="record pad"><h3>{label}</h3>
    <div className="split"><div><h4>Đối đầu</h4><ul>{opponents.map((id,i)=><li key={id}>{anchorName[id]} · {percent(row.byOpponent[i])}</li>)}</ul></div>
      <div><h4>AI đội / AI đối thủ</h4><ul>{policies.map(([a,b],i)=><li key={a+"/"+b}>{policyName[a]} / {policyName[b]} · {percent(row.byPolicy[i])}</li>)}</ul></div>
    </div>
    <p>Đặt bên A · {percent(row.bySide[0])} · Đặt bên B · {percent(row.bySide[1])}.</p>
  </div>;
}

export function ReleaseRankingView({data}:{data:Catalog}) {
  const [showLeague,setShowLeague]=useState(true);
  return <><Heading title="Xếp hạng thử nghiệm" description="Đối chiếu đội hình 3v3 trên roster hiện có."/>
    <p className="notice">{coverage}</p>
    <div className="actions">
      <button className={showLeague?"primary":"secondary"} aria-pressed={showLeague} onClick={()=>setShowLeague(true)}>Vòng tròn toàn bộ đội</button>
      <button className={!showLeague?"primary":"secondary"} aria-pressed={!showLeague} onClick={()=>setShowLeague(false)}>Các nghiên cứu đối chứng</button>
    </div>
    {showLeague?<RoundRobinView data={data}/>:<ControlledRankingView data={data}/>}
  </>;
}

function RoundRobinView({data}:{data:Catalog}) {
  const names=useNames(data);
  const [league,setLeague]=useState<RoundRobin>();
  const [error,setError]=useState("");
  const [query,setQuery]=useState(""),[page,setPage]=useState(0);
  const [mode,setMode]=useState<"synergy"|"points"|"all">("synergy");
  const synergy=useMemo(()=>league?assignSynergyTeams(league.standings):undefined,[league]);
  useEffect(()=>{
    const controller=new AbortController();
    fetch(`${prefix}/catalog/round-robin-v41.json`,{signal:controller.signal})
      .then(response=>{
        if (!response.ok) throw new Error("Không tải được bảng vòng tròn.");
        return response.json() as Promise<RoundRobin>;
      }).then(report=>{
        if (report.schema!==1||report.official!==false||!Array.isArray(report.standings)) throw new Error("Định dạng bảng vòng tròn không hợp lệ.");
        setLeague(report);
      }).catch((reason:Error)=>{if (reason.name!=="AbortError") setError(reason.message);});
    return ()=>controller.abort();
  },[]);
  if (error) return <p className="notice" role="alert">{error}</p>;
  if (!league) return <p role="status">Đang tải bảng vòng tròn…</p>;
  const showAll=mode==="all";
  const pointTeams=assignRankedTeams(league.standings);
  const assigned=(mode==="synergy"?synergy:undefined)??pointTeams.map(row=>({...row,links:teamSynergies(row.team.ids)}));
  const rosterCount=new Set(assigned.flatMap(row=>row.team.ids)).size;
  const borrowedCount=assigned.reduce((count,row)=>count+row.borrowed.length,0);
  const entries=showAll?league.standings.map(team=>({team,order:team.rank,borrowed:[],links:[]})):assigned;
  const term=query.trim().toLocaleLowerCase("vi");
  const results=entries.filter(row=>namesFor(row.team.ids,names).toLocaleLowerCase("vi").includes(term));
  const limit=24;
  return <section className="panel pad spaced">
    <div className="actions">
      {([["synergy","Ưu tiên bổ trợ"],["points","Chỉ theo điểm"],["all","Toàn bộ tổ hợp"]] as const).map(([value,label])=>
        <button key={value} className={mode===value?"primary":"secondary"} aria-pressed={mode===value}
          onClick={()=>{setMode(value);setPage(0);}}>{label}</button>)}
    </div>
    <h2>{showAll?`Vòng tròn ${number(league.standings.length)} đội`:`Phân đội ${number(rosterCount)} Pokémon`}</h2>
    {showAll?<>
      <p>{number(league.pairs)} cặp · {number(league.games)} trận · {number(league.gamesPerTeam)} trận mỗi đội. Mỗi cặp đấu hai trận, đổi bên ở trận thứ hai.</p>
      <p>Thắng {league.scoring.win} điểm · Hòa {league.scoring.draw} điểm · Thua {league.scoring.loss} điểm. Đội bằng điểm đồng hạng.</p>
    </>:<>
      <p>{number(assigned.length)} đội · {number(rosterCount)} Pokémon · {number(borrowedCount)} lượt mượn thành viên.</p>
      {mode==="synergy"&&synergy?<p>Giữ tối đa các nhóm có kỹ năng và nội tại cần nhau, rồi xét hỗ trợ và tổng điểm vòng tròn. Mỗi Pokémon có một đội chính.</p>:
        <p>Chọn đội có ba Pokémon chưa được xếp theo điểm vòng tròn từ cao xuống. Khi thiếu người để đủ 3v3, mượn từ đội đã xếp.</p>}
      {mode==="synergy"&&!synergy&&<p className="notice">Dữ liệu hiện có chưa đủ để phân đội theo bổ trợ. Đang hiển thị cách chia theo điểm.</p>}
    </>}
    <p className="muted">{mechanicProfiles[league.profile].label} · AI {policyName[league.policy]} ở cả hai bên · Seed {league.seed}.
      {league.timeouts>0&&` ${number(league.timeouts)} trận chạm giới hạn hành động được tính hòa.`}</p>
    <label className="field">Lọc theo Pokémon<input value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}}/></label>
    <div className="table-wrap"><table><thead><tr><th>{showAll?"Hạng":"Đội"}</th><th>Thành viên</th><th>Trận</th><th>Thắng</th><th>Hòa</th><th>Thua</th><th>Điểm</th>{!showAll&&<th>Hiệp đồng trong đội</th>}</tr></thead>
      <tbody>{results.slice(page*limit,page*limit+limit).map(({team,order,borrowed,links})=><tr key={teamKey(team.ids)}>
        <td>{order}</td><td>{namesFor(team.ids,names)}
          {borrowed.map(({id,from})=><div key={id} className="muted">Mượn {names.get(id)} từ đội {from}</div>)}</td>
        <td>{number(team.games)}</td><td>{number(team.wins)}</td>
        <td>{number(team.draws)}</td><td>{number(team.losses)}</td><td><strong>{number(team.points)}</strong></td>
        {!showAll&&<td>{links.length?links.map(link=><p key={link.rules}>{link.effect} <small className="muted">{link.rules}</small></p>):"Chưa có liên kết riêng trong bộ quy tắc phân đội."}</td>}
      </tr>)}</tbody></table></div>
    {!results.length&&<p>Không có đội khớp bộ lọc.</p>}
    {mode==="synergy"&&<details className="record pad">
      <summary>Đối chứng đóng góp khi giữ nguyên hai đồng đội</summary>
      <p>Mỗi tổ hợp đấu {number(teamSynergyAudit.gamesPerLineup)} trận với cùng đối thủ, seed và AI. Chênh lệch tính so với thành viên đầu tiên trong từng bảng.</p>
      {teamSynergyAudit.comparisons.map(group=><div key={group.id} className="spaced">
        <h3>Giữ {namesFor(group.core,names)}</h3>
        <div className="table-wrap"><table><thead><tr><th>Thành viên thứ ba</th><th>Điểm vòng tròn</th><th>Thắng trong đối chứng</th><th>Chênh tỷ lệ thắng</th><th>Khoảng mẫu 95%</th></tr></thead>
          <tbody>{group.rows.map((row,i)=><tr key={row.id}><td>{names.get(row.id)}</td><td>{number(row.leaguePoints)}</td><td>{percent(row.rate)}</td>
            <td>{i?signed(row.pairedDelta.estimate):"Mốc so sánh"}</td><td>{i?difference(row.pairedDelta.confidence):"—"}</td></tr>)}</tbody></table></div>
      </div>)}
    </details>}
    {showAll&&<div className="actions">
      <button className="secondary" disabled={page===0} onClick={()=>setPage(p=>p-1)}>Trang trước</button>
      <span>{results.length?number(page*limit+1):0} – {number(Math.min((page+1)*limit,results.length))}/{number(results.length)} đội</span>
      <button className="secondary" disabled={(page+1)*limit>=results.length} onClick={()=>setPage(p=>p+1)}>Trang sau</button>
      <a className="text-button" href={`${prefix}/catalog/round-robin-v41.json`} download>Tải bảng điểm JSON</a>
    </div>}
  </section>;
}

function ControlledRankingView({data}:{data:Catalog}) {
  const names=useNames(data);
  const [study,setStudy]=useState<ReleaseStudy>();
  const [error,setError]=useState("");
  const [profile,setProfile]=useState<ReleaseProfile>("reference-v41");
  const [phase,setPhase]=useState<"fixed"|"screen"|"confirmation">("fixed");
  const [query,setQuery]=useState(""),[page,setPage]=useState(0),[detail,setDetail]=useState("");
  const [anchor,setAnchor]=useState<Anchor>("necrozma");
  const [out,setOut]=useState("");
  useEffect(()=>{
    const controller=new AbortController();
    fetch(`${prefix}/catalog/research-ranking-v41.json`,{signal:controller.signal})
      .then(response=>{
        if (!response.ok) throw new Error("Không tải được dữ liệu nghiên cứu.");
        return response.json() as Promise<ReleaseStudy>;
      }).then(report=>{
        if (report.schema!==1||report.official!==false) throw new Error("Định dạng bảng nghiên cứu không hợp lệ.");
        setStudy(report);
      }).catch((reason:Error)=>{if (reason.name!=="AbortError") setError(reason.message);});
    return ()=>controller.abort();
  },[]);
  const fixed=study?.fixed.profiles.find(group=>group.profile===profile);
  const table=study&&phase!=="fixed"?study[phase]:undefined;
  const scores=table?.profiles.find(group=>group.profile===profile)?.rows;
  const filtered=scores?.filter(row=>namesFor(study!.teams[row.team],names).toLocaleLowerCase("vi").includes(query.toLocaleLowerCase("vi")));
  const selected=scores?.find(row=>row.team===detail);
  const fixedFocus=anchorIds.includes(detail as Anchor)?detail as Anchor:"necrozma";
  const controlled=study?.controlled.filter(row=>row.anchor===anchor&&(!out||row.out===out))
    .map(row=>({row,result:row.estimates.find(item=>item.profile===profile)!}));
  return <>
    {error&&<p className="notice" role="alert">{error}</p>}
    {!study&&!error&&<p role="status">Đang tải kết quả…</p>}
    {study&&fixed&&<>
      <section className="panel pad spaced">
        <div className="split">
          <label className="field">Phạm vi xếp hạng<select value={phase} onChange={e=>{setPhase(e.target.value as typeof phase);setPage(0);setDetail("");}}>
            <option value="fixed">Sáu đội · vòng tròn</option><option value="screen">Đội hỗn hợp · sàng lọc</option>
            <option value="confirmation">Đội hỗn hợp · kiểm tra lại</option>
          </select></label>
          <label className="field">Hồ sơ xếp hạng<select value={profile} onChange={e=>{setProfile(e.target.value as ReleaseProfile);setPage(0);}}>
            {releaseProfiles.map(id=><option value={id} key={id}>{mechanicProfiles[id].label}</option>)}</select></label>
        </div>
        <p>{mechanicProfiles[profile].assumptions} <span className="muted">{mechanicProfiles[profile].source}</span></p>
        <p>{number(study.games)} trận đã chạy · Roster {study.roster.length} dạng · {study.legalTeams} tổ hợp hợp lệ.
          {table?` Nhóm này có ${table.count} đội, ${table.seeds.length} seed, ba cặp AI và sáu đối thủ cố định (có đối đầu cùng đội).`:
            ` Benchmark có ${number(study.fixed.games)} trận mỗi hồ sơ, ${study.fixed.seeds.length} seed, chín cặp AI và đảo bên.`}</p>
        {study.timeout>0&&<p className="muted">{study.timeout} trận chạm giới hạn hành động trong toàn nghiên cứu, được tính hòa.</p>}
        <p className="muted">Khoảng mẫu 95% gộp theo seed. Khoảng hạng qua hồ sơ và qua AI phản ánh độ nhạy trong mẫu này.
          Nhóm kiểm tra lại dùng seed mới và chỉ xếp các đội đã qua sàng lọc hoặc đội mốc.</p>
        {filtered&&<label className="field">Lọc theo Pokémon<input value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}}/></label>}
        <div className="table-wrap"><table><thead><tr><th>Hạng</th><th>Đội</th><th>Thắng</th><th>Khoảng mẫu 95%</th>
          <th>Hạng qua hồ sơ</th>{table&&<th>Hạng qua AI và hồ sơ</th>}<th>Bằng chứng game</th></tr></thead>
        <tbody>{table?filtered?.slice(page*24,page*24+24).map(row=>{
          const range=table.ranges.find(item=>item.team===row.team)!;
          return <tr key={row.team}><td>{row.rank}</td><td><button className="profileName" onClick={()=>setDetail(row.team)}>
            {namesFor(study.teams[row.team],names)}</button></td><td>{percent(row.rate)}</td>
            <td>{interval(row.confidence)}</td><td>{range.rank.join(" – ")}</td>
            <td>{range.aiRank.join(" – ")}</td><td>Coverage chưa đủ</td></tr>;
        }):fixed.ranked.map(row=>{
          const range=study.fixed.ranges.find(item=>item.team===row.team)!;
          return <tr key={row.team}><td>{row.rank}</td><td><button className="profileName" onClick={()=>setDetail(row.team)}>
            {anchorName[row.team]}</button></td><td>{percent(row.winRate)}</td>
            <td>{interval(row.sampling95)}</td><td>{range.rank.join(" – ")}</td><td>Coverage chưa đủ</td></tr>;
        })}</tbody></table></div>
        {filtered&&<div className="actions"><button className="secondary" disabled={page===0} onClick={()=>setPage(p=>p-1)}>Trang trước</button>
          <span>{filtered.length?Math.min(page*24+1,filtered.length):0} – {Math.min((page+1)*24,filtered.length)}/{filtered.length} đội</span>
          <button className="secondary" disabled={(page+1)*24>=filtered.length} onClick={()=>setPage(p=>p+1)}>Trang sau</button></div>}
        {!table&&<div className="record pad"><h3>Đối đầu của {anchorName[fixedFocus]}</h3>
          <label className="field">Đội xem đối đầu<select value={fixedFocus} onChange={e=>setDetail(e.target.value)}>
            {anchorIds.map(id=><option value={id} key={id}>{anchorName[id]}</option>)}</select></label>
          <div className="table-wrap"><table><thead><tr><th>Đối thủ</th><th>Thắng</th><th>Khoảng mẫu</th><th>Đội bên A/B</th></tr></thead><tbody>
            {anchorIds.filter(id=>id!==fixedFocus).map(id=>{
              const match=fixed.matchups[fixedFocus+"/"+id];
              return <tr key={id}><td>{anchorName[id]}</td><td>{percent(match.winRate)}</td><td>{interval(match.sampling95)}</td>
                <td>{percent(fixed.sideMatches[fixedFocus+"/left"].winRate)} / {percent(fixed.sideMatches[fixedFocus+"/right"].winRate)} (gộp)</td></tr>;
            })}
          </tbody></table></div></div>}
        {selected&&<TeamBreakdown row={selected} label={namesFor(study.teams[selected.team],names)} opponents={study.anchors} policies={study.policies}/>}
      </section>
      <section className="panel pad spaced">
        <h2>Thay một thành viên có đối chứng</h2>
        <p>Giữ hai thành viên đúng vị trí, seed, AI và đối thủ. Chênh lệch là hiệu ứng trong đội đã chọn. Thiết kế này chưa tách được sức mạnh riêng của từng Pokémon.</p>
        <div className="split">
          <label className="field">Đội gốc<select value={anchor} onChange={e=>{setAnchor(e.target.value as Anchor);setOut("");}}>
            {anchorIds.map(id=><option value={id} key={id}>{anchorName[id]}</option>)}</select></label>
          <label className="field">Thành viên được thay<select value={out} onChange={e=>setOut(e.target.value)}>
            <option value="">Tất cả</option>{teamIds[anchor].map(id=><option key={id} value={id}>{names.get(id)}</option>)}</select></label>
        </div>
        <div className="table-wrap"><table><thead><tr><th>Thành viên ra</th><th>Thành viên vào</th><th>Chênh thắng</th><th>Khoảng mẫu 95%</th><th>Đối thủ ảnh hưởng nhiều nhất</th></tr></thead><tbody>
          {controlled?.map(({row,result})=>{
            const i=result.byOpponent.reduce((best,v,index,all)=>Math.abs(v)>Math.abs(all[best])?index:best,0);
            return <tr key={row.out+"/"+row.in}><td>{names.get(row.out)}</td><td>{names.get(row.in)}</td>
              <td>{signed(result.estimate)}</td><td>{difference(result.confidence)}</td>
              <td>{anchorName[study.anchors[i]]} · {signed(result.byOpponent[i])}</td></tr>;
          })}
        </tbody></table></div>
      </section>
      <section className="panel pad spaced">
        <h2>Hiệp đồng có đối chứng</h2>
        <p>Giữ một Pokémon cố định, so bốn cấu hình để đo chênh lệch của việc ghép cả hai thành viên trong đúng nhóm đối thủ.</p>
        <div className="table-wrap"><table><thead><tr><th>Thành viên cố định</th><th>Cặp thử</th><th>Cặp đối chứng</th><th>Chênh tương tác</th><th>Khoảng mẫu 95%</th></tr></thead><tbody>
          {study.synergy.map(row=>{
            const model=row.estimates.find(x=>x.profile===profile)!;
            return <tr key={row.name}><td>{names.get(row.core)}</td><td>{namesFor([row.a,row.b],names)}</td>
              <td>{namesFor([row.altA,row.altB],names)}</td><td>{signed(model.estimate)}</td><td>{difference(model.confidence)}</td></tr>;
          })}
        </tbody></table></div>
        <div className="actions">
          <a className="secondary" href={`${prefix}/catalog/research-ranking-v41.json`} download>Tải bảng và phương pháp JSON</a>
          <a className="text-button" href="#experimental-v40">Benchmark v4.0 lưu trữ</a>
          <a className="text-button" href="#team-comparison">So sánh hai đội</a>
        </div>
      </section>
    </>}
  </>;
}
