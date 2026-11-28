"use client";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Database, Grid2X2, List, Search } from "lucide-react";
import { Catalog, categories, fold, number, Optimization, Profile, Rule, ruleStatus, Skill, Stat, stats, tags, teamBenchmarkUrl } from "./data";
import { getLoadout, selectBranch } from "./storage";
import { teamProblem } from "./research/engine";
import { optimizeInBrowser } from "./research/client";
import { releaseGate } from "./research/unified/gate";
import { ProfileTable, RefLink, Stage } from "./lab";
import { aggregateMatches, historicalMatches, loadTeamBenchmark, rankTeams, TeamBenchmark } from "./team-ranking";

export function Heading({title,description}:{title:string;description:string}) {
  return <div className="page-heading"><h1>{title}</h1><p>{description}</p></div>;
}
export function Picker({profiles,value,onChange,label,exclude=[]}:{profiles:Profile[];value:string;onChange:(v:string)=>void;label:string;exclude?:string[]}) {
  return <label className="field">{label}<select value={value} onChange={e=>onChange(e.target.value)}>
    <option value="">Chọn hồ sơ</option>{profiles.filter(p=>p.id===value||!exclude.includes(p.id)).map(p=><option key={p.id} value={p.id}>{p.name} · {p.stage}</option>)}
  </select></label>;
}
function RuleNote({rule}:{rule:Rule}) {
  return <p className="notice spaced"><strong>{rule.code ? `${rule.code} · ${ruleStatus[rule.source.status]??rule.source.status}` : "Ghi chú nguồn"}</strong> · {rule.description} <RefLink {...rule.source}/></p>;
}
function ProfileDetail({p,data}:{p:Profile;data:Catalog}) {
  const [tab,setTab]=useState(p.breakthrough?"breakthrough":"overview");
  const coverage=data.engine.profiles[p.id];
  return <>
    <a className="text-button back" href="#dex"><ArrowLeft size={16}/> Pokédex</a>
    <section className="panel detail-head"><div className="eyebrow"><Database size={15}/> HỒ SƠ NGUỒN</div><h1>{p.name}</h1>
      <div className="pill-row"><Stage stage={p.stage}/>{p.types.map(type=><span className="chip neutral" key={type}>{type}</span>)}{!p.types.length&&<span className="chip neutral">Hệ chưa xác định</span>}
        {p.confirmation&&<span className="chip mint">Hệ đã xác nhận</span>}
        {p.archiveOnly&&<span className="chip amber">Hồ sơ lịch sử</span>}{p.typeSource&&<RefLink {...p.typeSource}/>}<RefLink {...p.source}/></div>
    </section>
    <div className="tabs" aria-label="Thông tin hồ sơ">{[["overview","Tổng quan"],["skills","Kỹ năng gốc"],...(p.breakthrough?[["breakthrough","Đột phá v1.0"]]:[]),["analysis","Phân tích"],["history","Nguồn & phiên bản"]].map(([key,label])=><button key={key} className={tab===key?"active":""} onClick={()=>setTab(key)}>{label}</button>)}</div>
    {tab==="overview"&&<section className="panel pad"><h2>Chỉ số cơ bản</h2><div className="stat-grid">{[...stats.map(([key,label])=>[label,p.stats[key]] as const),["BST",p.bst]].map(([label,value])=><div className="stat-card" key={label}><small>{label}</small><strong>{value??"—"}</strong></div>)}</div><p className="muted">Trạng thái hồ sơ {p.identity} · <RefLink {...p.statsSource}/></p>
    {p.mechanicsRules?.map(rule=><RuleNote key={rule.id} rule={rule}/>)}
    {p.previousStats&&<details className="record spaced"><summary>Chỉ số hồ sơ nền v{p.previousStats.source.version}</summary>
      <div className="record-body"><p>{stats.map(([key,label])=>`${label} ${p.previousStats!.values[key]}`).join(" · ")} · BST {p.previousStats.bst}</p><RefLink {...p.previousStats.source}/></div></details>}
    {p.aliases.length>0&&<p>Tên nguồn / alias · {p.aliases.join(", ")}</p>}</section>}
    {tab==="skills"&&<section className="panel pad"><h2>Kỹ năng và bị động</h2><p className="muted">Ô Pro chỉ được gán khi có bằng chứng. Dấu — chỉ trường chưa có giá trị chuẩn hóa.</p>
      <div className="list">{p.skills.map(s=><details className="record" key={s.id}><summary><strong>{s.name}</strong><span className="chip neutral">{categories[s.category]??s.category}</span></summary>
      <div className="record-body"><p className="muted">{[s.type,s.target,s.damageKind,s.power===null?null:`Uy lực ${s.power}`,s.cooldown===null?null:`CD ${s.cooldown}`].filter(Boolean).join(" · ")||s.metadata||"—"}</p>
      {s.resolutions?.map(rule=><RuleNote key={rule.id} rule={rule}/>)}
      {s.resolutions?.length?<details className="spaced"><summary>Mô tả nguồn để đối chiếu</summary><p>{s.description}</p></details>:<p>{s.description}</p>}<div className="pill-row"><RefLink {...s.source}/><span className="chip neutral">{s.source.status}</span>
      {coverage?.moves.includes(s.name)&&<span className="chip mint">Thực thi một phần</span>}</div></div></details>)}</div></section>}
    {tab==="breakthrough"&&p.breakthrough&&<Breakthrough profile={p}/>}
    {tab==="analysis"&&<section className="panel pad"><h2>Tín hiệu cơ chế</h2><p className="muted">Các cụm từ có trong mô tả nguồn. Cần đọc điều kiện kích hoạt để đánh giá tác dụng.</p>
      <div className="pill-row">{p.mentions.map(key=><span className="chip mint" key={key}>{tags[key]}</span>)}</div>
      <p>{coverage?`${coverage.moves.length} kỹ năng có nhánh thực thi nghiên cứu.`:"Chưa có kỹ năng được đăng ký trong mô hình."}</p><p>Xếp tier chung · <strong>Unranked</strong></p></section>}
    {tab==="history"&&<section className="panel pad">
      {p.confirmation&&<>
        <h2>Xác nhận hồ sơ v{p.confirmation.version}</h2>
        <p>Người dùng xác nhận hệ {p.types.join("/")} ngày {new Date(p.confirmation.date).toLocaleDateString("vi-VN",{timeZone:"UTC"})}.</p>
        <p>Hệ trong hồ sơ nguồn · {p.confirmation.previousTypes.join("/")||"Chưa ghi hệ"}</p>
        {p.confirmation.previousName!==p.name&&<p>Tên nguồn · {p.confirmation.previousName}</p>}
      </>}
      <h2>Nguồn hồ sơ v{p.source.version}</h2><p><RefLink {...p.source}/></p><pre className="source-text">{p.description}</pre>
    </section>}
  </>;
}

function Breakthrough({profile}:{profile:Profile}) {
  const [choices,setChoices]=useState<Record<string,string>>({});
  const [preview,setPreview]=useState<Record<string,string>>({});
  const [error,setError]=useState(""),[writing,setWriting]=useState(false),[ready,setReady]=useState(false);
  useEffect(()=>{
    let active=true;
    getLoadout(profile.id).then(value=>{if(active){setChoices(value);setPreview(value);}})
      .catch(()=>{if(active)setError("Không thể đọc dữ liệu nhánh trên thiết bị này.");})
      .finally(()=>{if(active)setReady(true);});
    return ()=>{active=false;};
  },[profile.id]);
  const kit=profile.breakthrough;
  if(!kit)return null;
  return <section className="panel pad"><h2>Bộ đột phá v1.0</h2>
    <p className="muted">Xem từng nhánh và lưu một lựa chọn cho mỗi ô. Ô đã chọn có thể đổi sang nhánh đột phá khác. Các ô không có nhánh vẫn dùng kỹ năng gốc.</p>
    <p><RefLink {...kit.source}/></p>{error&&<p className="notice" role="alert">{error}</p>}
    <div className="list">{kit.slots.map((slot,i)=>{
      const key=String(i), branch=slot.choices.find(b=>b.id===preview[key])??slot.choices[0];
      const original=profile.skills.find(s=>s.id===slot.baseSkillId);
      const chosen=slot.choices.find(b=>b.id===choices[key]);
      return <article className="record pad" key={slot.label}><div className="pill-row"><h3>{slot.label}</h3>
        <RefLink {...slot.source}/>{chosen&&<span className="chip mint">Đã chọn · {chosen.name}</span>}</div>
        {branch?<><label className="field spaced">Xem nhánh · {slot.label}<select disabled={!ready||writing} value={branch.id} onChange={e=>setPreview({...preview,[key]:e.target.value})}>
          {slot.choices.map(b=><option value={b.id} key={b.id}>Nhánh {b.branch} · {b.name}</option>)}</select></label>
          <p className="muted">{[branch.type,branch.target,branch.damageKind,branch.power===null?null:`Uy lực ${branch.power}`,branch.cooldown===null?null:`CD ${branch.cooldown}`].filter(Boolean).join(" · ")}</p>
          {branch.resolutions.map(rule=><RuleNote key={rule.id} rule={rule}/>)}
          {branch.resolutions.length?<details className="spaced"><summary>Mô tả nguồn để đối chiếu</summary><p>{branch.description}</p></details>:<p>{branch.description}</p>}
          <div className="pill-row spaced"><RefLink {...branch.source}/><button className="secondary" disabled={!ready||writing||chosen?.id===branch.id}
            onClick={async()=>{setError("");setWriting(true);try{setChoices(await selectBranch(profile.id,key,branch.id));}
            catch{setError("Không thể lưu nhánh trong trình duyệt.");}finally{setWriting(false);}}}>Dùng nhánh này</button></div></>:<>
          <p><strong>{original?.name}</strong> <span className="chip neutral">Kỹ năng gốc</span></p><p>{original?.description}</p>
          {original&&<p><RefLink {...original.source}/></p>}</>}
      </article>;
    })}</div>
  </section>;
}

export function Dex({data,id,open,quick=false}:{data:Catalog;id?:string;open:(id:string)=>void;quick?:boolean}) {
  const [query,setQuery]=useState(""),[stage,setStage]=useState(""),[type,setType]=useState(""),[dynamax,setDynamax]=useState(""),
    [status,setStatus]=useState(""),[mechanic,setMechanic]=useState(""),[sort,setSort]=useState<Stat|"bst"|"name">("name"),
    [min,setMin]=useState(""),[grid,setGrid]=useState(false),[upgraded,setUpgraded]=useState(false);
  const result=useMemo(()=>data.profiles.filter(p=>
    fold([p.name,...p.aliases].join(" ")).includes(fold(query.trim()))&&(!stage||p.stage===stage)&&
    (!type||p.types.includes(type))&&(!dynamax||p.dynamax===(dynamax==="yes"))&&(!status||p.identity===status)&&
    (!upgraded||!!p.breakthrough)&&(!mechanic||p.mentions.includes(mechanic))&&(!min||(p.bst??-1)>=Number(min))
  ).sort((a,b)=>sort==="name"?a.name.localeCompare(b.name,"vi"):
    sort==="bst"?(b.bst??-1)-(a.bst??-1):(b.stats[sort]??-1)-(a.stats[sort]??-1)),
  [data,query,stage,type,dynamax,status,mechanic,min,sort,upgraded]);
  if(id) {
    const p=data.profiles.find(p=>p.id===id);
    return p?<ProfileDetail key={p.id} p={p} data={data}/>:<p className="notice">Hồ sơ không tồn tại. <a href="#dex">Về Pokédex</a></p>;
  }
  return <>
    {!quick&&<Heading title="Pokédex" description="Tra cứu chỉ số, kỹ năng và các hiệu chỉnh theo cơ chế PvP v2.0."/>}
    <div className={quick?"quick-search":"panel filters"}><label className="search-field"><Search size={17}/>
      <input aria-label="Tên hoặc alias Pokémon" autoFocus={quick} placeholder="Nhập tên hoặc alias Pokémon…" value={query} onChange={e=>setQuery(e.target.value)}/></label>
      {!quick&&<><label className="field">Dạng<select value={stage} onChange={e=>setStage(e.target.value)}><option value="">Tất cả</option>{[...new Set(data.profiles.map(p=>p.stage))].map(s=><option key={s}>{s}</option>)}</select></label>
      <label className="field">Hệ<select value={type} onChange={e=>setType(e.target.value)}><option value="">Tất cả</option>{[...new Set(data.profiles.flatMap(p=>p.types))].sort().map(t=><option key={t}>{t}</option>)}</select></label>
      <label className="field">Dynamax<select value={dynamax} onChange={e=>setDynamax(e.target.value)}><option value="">Tất cả</option><option value="yes">Có</option><option value="no">Không ghi nhận</option></select></label>
      <label className="field">Cơ chế<select value={mechanic} onChange={e=>setMechanic(e.target.value)}><option value="">Tất cả</option>{Object.entries(tags).map(([key,tag])=><option key={key} value={key}>{tag}</option>)}</select></label>
      <label className="field">Xác minh<select value={status} onChange={e=>setStatus(e.target.value)}><option value="">Tất cả</option>{["USER_CONFIRMED","DOCUMENTED","INFERRED","UNKNOWN"].map(s=><option key={s}>{s}</option>)}</select></label>
      <label className="field">BST tối thiểu<input type="number" min="0" placeholder="—" value={min} onChange={e=>setMin(e.target.value)}/></label>
      <label className="field">Đột phá<select value={upgraded?"yes":""} onChange={e=>setUpgraded(e.target.value==="yes")}><option value="">Tất cả</option><option value="yes">Có hồ sơ đột phá</option></select></label>
      <label className="field">Sắp xếp<select value={sort} onChange={e=>setSort(e.target.value as typeof sort)}><option value="name">Tên</option><option value="bst">BST</option>{stats.map(([key,label])=><option value={key} key={key}>{label}</option>)}</select></label></>}
    </div>
    {quick?<div className="quick-results">{result.slice(0,12).map(p=><button key={p.id} onClick={()=>open(p.id)}>{p.name}<Stage stage={p.stage}/><ArrowRight size={15}/></button>)}{!result.length&&<p className="empty">Không có kết quả.</p>}</div>:
    <><div className="section-title"><span className="muted">{result.length} kết quả</span><div className="segmented">
      <button className={!grid?"active":""} onClick={()=>setGrid(false)} aria-label="Dạng bảng"><List size={17}/></button>
      <button className={grid?"active":""} onClick={()=>setGrid(true)} aria-label="Dạng lưới"><Grid2X2 size={16}/></button></div></div>
    {grid?<div className="team-grid">{result.map(p=><button className="team-card panel" onClick={()=>open(p.id)} key={p.id}><Stage stage={p.stage}/><strong>{p.name}</strong><p>{p.types.join(" / ")||"Hệ chưa xác định"} · BST {p.bst??"—"}</p></button>)}{!result.length&&<p className="empty">Không có kết quả.</p>}</div>:
      <div className="panel"><ProfileTable rows={result} open={open}/></div>}</>}
  </>;
}
const interactions=[["bypass","shield","Xuyên hoặc xóa bảo vệ có thể gây áp lực lên hộ thuẫn. Xem kỹ năng để phân biệt xuyên với xóa."],
  ["anti-heal","healing","Chống hồi phục có thể làm giảm giá trị hồi HP khi điều kiện áp dụng được thỏa mãn."],
  ["harvest","armor","Giáp Nặng vẫn giới hạn Harvest theo từng thành phần."]];

function currentEvidence(profile:Profile|undefined, loadout:Record<string,string>) {
  if (!profile) return [];
  if (!profile.breakthrough) return profile.skills;
  const selected = profile.breakthrough.slots.flatMap((slot,i):Skill[]=>{
    if (!slot.choices.length) return profile.skills.filter(s=>s.id===slot.baseSkillId);
    const chosen=slot.choices.find(s=>s.id===loadout[i]);
    return chosen?[chosen]:slot.choices;
  });
  return [...selected,...profile.skills.filter(s=>!["ability","active","rage"].includes(s.category))];
}

export function Compare({data,counter,open}:{data:Catalog;counter:boolean;open:(id:string)=>void}) {
  const [a,setA]=useState("miraidon"),[b,setB]=useState("koraidon");
  const left=data.profiles.find(p=>p.id===a),right=data.profiles.find(p=>p.id===b);
  const [loadouts,setLoadouts]=useState<Record<string,Record<string,string>>>({});
  useEffect(()=>{
    if (!counter) return;
    let live=true;
    Promise.all([getLoadout(a),getLoadout(b)]).then(([x,y])=>{if(live)setLoadouts({[a]:x,[b]:y});})
      .catch(()=>{if(live)setLoadouts({});});
    return ()=>{live=false;};
  },[a,b,counter]);
  const hints=interactions.flatMap(([attack,defense,msg])=>[[left,right],[right,left]].flatMap(([att,def])=>{
    const evidence=currentEvidence(att,loadouts[att?.id??""]??{}).find(s=>s.mentions.includes(attack));
    const response=currentEvidence(def,loadouts[def?.id??""]??{}).find(s=>s.mentions.includes(defense));
    return evidence&&response&&att&&def?[{att,def,evidence,response,msg}]:[];
  }));
  return <><Heading title={counter?"So sánh khắc chế":"So sánh Pokémon"} description={counter?"Đối chiếu các cơ chế trong nhánh đã chọn hoặc nhánh hiện hành có thể chọn.":"Đặt hai hồ sơ cạnh nhau để kiểm tra sáu chỉ số và phạm vi dữ liệu."}/>
    <section className="panel pad split"><Picker profiles={data.profiles} label="Hồ sơ A" value={a} onChange={setA} exclude={[b]}/>
      <Picker profiles={data.profiles} label="Hồ sơ B" value={b} onChange={setB} exclude={[a]}/></section>
    {left&&right&&(counter?<section className="panel pad spaced"><h2>Tương tác có điều kiện</h2>
    {hints.length?hints.map(({att,def,evidence,response,msg})=><article className="record pad" key={att.id+evidence.id+msg}><strong>{att.name} ↔ {def.name}</strong><p>{msg}</p><small>{evidence.name} <RefLink {...evidence.source}/> · {response.name} <RefLink {...response.source}/></small></article>):
      <p className="notice">Chưa đủ bằng chứng để phân loại khắc chế cho cặp này.</p>}</section>:
      <section className="panel spaced"><ProfileTable rows={[left,right]} open={open}/><div className="pad comparison-bars">{stats.map(([key,label])=>{
        const x=left.stats[key], y=right.stats[key], max=Math.max(x??0,y??0,1);
        return <div className="compare-row" key={key}><span>{label}</span><div><div className="bar mint" style={{width:`${(x??0)/max*100}%`}}/></div><strong>{x??"—"} / {y??"—"}</strong><div><div className="bar violet" style={{width:`${(y??0)/max*100}%`}}/></div></div>;
      })}</div></section>)}</>;
}

function useTeamBenchmark() {
  const [report,setReport]=useState<TeamBenchmark>();
  const [error,setError]=useState("");
  useEffect(()=>{
    let active=true;
    loadTeamBenchmark(teamBenchmarkUrl).then(report=>{if(active)setReport(report);})
      .catch(e=>{if(active)setError(e instanceof Error?e.message:"Không tải được benchmark đội hình.");});
    return ()=>{active=false;};
  },[]);
  return {report,error};
}

export function Builder({data,preset,optimizer,open}:{data:Catalog;preset?:string;optimizer:boolean;open:(id:string)=>void}) {
  const {report}=useTeamBenchmark();
  const teams=data.teams;
  const lineupId=preset?.startsWith("benchmark-") ? preset.slice("benchmark-".length) : undefined;
  const [selectedLineup,setSelectedLineup]=useState(lineupId??"");
  const [ids,setIds]=useState<string[]>((teams.find(t=>t.id===preset)??teams[Number(preset)])?.ids??["","",""]);
  const lineup=report?.lineups.find(t=>t.id===selectedLineup);
  useEffect(()=>{
    const requested=report?.lineups.find(t=>t.id===lineupId);
    if (requested) setIds(requested.ids);
  },[report,lineupId]);
  const eligible=data.profiles.filter(p=>!p.archiveOnly);
  const picked=ids.map(id=>eligible.find(p=>p.id===id)).filter((p):p is Profile=>!!p);
  const active=teams.filter(t=>t.ids.every(id=>ids.includes(id)));
  const [feedback,setFeedback]=useState("");
  function chooseSlot(index:number, value:string) {
    const next=ids.map((id,i)=>i===index?value:id);
    const problem=teamProblem(next.flatMap(id=>eligible.filter(p=>p.id===id)));
    setFeedback(problem??"");
    if (!problem) {setSelectedLineup("");setIds(next);}
  }
  if (optimizer) return releaseGate.open?<Optimizer data={data}/>:<><Heading title="Tối ưu đội chính thức" description="Khảo sát đội hình 3v3."/><p className="notice">{releaseGate.reason}</p>
    <a className="secondary" href="#experimental-optimizer">Mở tối ưu đội thử nghiệm</a> <a className="secondary" href="#experimental-sweep">Mở quét đội hình thử nghiệm</a></>;
  return <><Heading title="Lập đội" description="Chọn tối đa ba dạng và kiểm tra điều kiện hiệp đồng đã ghi nhận."/>
    <section className="panel pad"><div className="pill-row">{teams.map(t=><button className="secondary" key={t.name} onClick={()=>{setSelectedLineup("");setIds(t.ids);setFeedback("");}}>{t.name}</button>)}</div>
    {report&&<label className="field spaced">Đội benchmark lưu trữ<select value={selectedLineup} onChange={e=>{
      const next=report.lineups.find(t=>t.id===e.target.value);
      setSelectedLineup(e.target.value);if(next){setIds(next.ids);setFeedback("");}
    }}><option value="">Chọn đội đã benchmark</option>{report.lineups.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>}
    <div className="three split spaced">{ids.map((id,i)=><Picker key={i} profiles={eligible} value={id} onChange={value=>chooseSlot(i,value)} label={`Vị trí ${i+1}`} exclude={ids}/>)}</div></section>
    {feedback&&<p className="notice spaced" role="alert">{feedback}</p>}
    {lineup&&<section className="panel pad spaced"><h2>{lineup.name}</h2>
      {lineup.reused.length>0&&<p>Thành viên bổ sung đã có đội · {lineup.reused.map(id=>eligible.find(p=>p.id===id)?.name).join(", ")}</p>}
      <a href="#team-rank-archive" className="text-button">Xem benchmark lưu trữ</a>
    </section>}
    {picked.length>0&&<div className="panel spaced"><ProfileTable rows={picked} open={open}/></div>}
    {picked.some(p=>p.breakthrough)&&<div className="panel pad spaced"><h2>Nhánh đã chọn cho đội</h2>
      <div className="list">{picked.filter(p=>p.breakthrough).map(p=><TeamLoadout key={p.id} profile={p} open={open}/>)}</div></div>}
    <div className="section-title"><h2>Hiệp đồng đã ghi nhận</h2></div>
    {active.map(t=><article className="panel pad" key={t.id}><h3>{t.name}</h3>
      <div className="pill-row spaced"><span className="chip mint">BST đội {number(t.bst)}</span>
        <span className="chip neutral">{t.resonant} Cộng hưởng</span><RefLink {...t.source}/></div>
      {t.rules.map(rule=><RuleNote key={rule.id} rule={rule}/>)}
    </article>)}
    {!active.length&&<p className="notice">Chưa có bộ ba tham chiếu khớp đủ. Các tương tác khác cần đọc hồ sơ thành viên.</p>}
  </>;
}

function TeamLoadout({profile,open}:{profile:Profile;open:(id:string)=>void}) {
  const [loadout,setLoadout]=useState<Record<string,string>>();
  useEffect(()=>{getLoadout(profile.id).then(setLoadout).catch(()=>setLoadout({}));},[profile.id]);
  const selected = profile.breakthrough?.slots.flatMap((slot,i)=>slot.choices.filter(b=>b.id===loadout?.[i]))??[];
  return <div className="record pad"><button className="profileName" onClick={()=>open(profile.id)}>{profile.name}</button>
    <p>{selected.map(branch=>branch.name).join(" · ") || (loadout?"Chưa chọn nhánh":"Đang đọc lựa chọn…")}</p></div>;
}
function Optimizer({data}:{data:Catalog}) {
  const [opponents,setOpponents]=useState(["black-kyurem","white-kyurem","unova-kyurem"]);
  const [locked,setLocked]=useState(["","",""]),[seed,setSeed]=useState(1000),[scale,setScale]=useState(.6);
  const [result,setResult]=useState<Optimization>(),[pending,setPending]=useState(false),[error,setError]=useState("");
  const pool=data.profiles.filter(p=>!p.archiveOnly&&p.id in data.engine.profiles);
  return <><Heading title="Team Optimizer" description="Thử các tổ hợp 3v3 trong tập hồ sơ engine hỗ trợ, giữ những thành viên bạn đã khóa."/>
    <p className="notice">Tỷ lệ thắng mô phỏng không phải tỷ lệ thắng thực chiến trên máy chủ Pokeland Legends.</p>
    <form className="panel pad spaced" onSubmit={async e=>{
      e.preventDefault();setPending(true);setResult(undefined);setError("");
      try{setResult(await optimizeInBrowser(data,{opponents,locked:locked.filter(Boolean),seed,scale}).result);}
      catch(e){setError((e as Error).message);}finally{setPending(false);}
    }}>
      <h2>Đội đối thủ</h2><div className="three split spaced">{opponents.map((value,i)=><Picker key={i} label={`Vị trí ${i+1}`} value={value} exclude={opponents}
        profiles={pool} onChange={id=>setOpponents(opponents.map((p,j)=>j===i?id:p))}/>)}</div>
      <h3>Thành viên khóa</h3><div className="three split spaced">{locked.map((value,i)=><Picker key={i} label={`Khóa ${i+1}`} value={value} exclude={locked}
        profiles={pool} onChange={id=>setLocked(locked.map((p,j)=>j===i?id:p))}/>)}</div>
      <div className="split spaced"><label className="field">Seed đầu<input type="number" min="0" max={2**32-1} value={seed} onChange={e=>setSeed(Number(e.target.value))}/></label>
      <label className="field">Hệ số sát thương<select value={scale} onChange={e=>setScale(Number(e.target.value))}>{[.2,.4,.6,.9].map(value=><option value={value} key={value}>{value}</option>)}</select></label></div>
      <details className="record spaced"><summary><strong>Giả định mô hình</strong></summary><ul className="readable">{data.engine.assumptions.map(a=><li key={a}>{a}</li>)}</ul></details>
      <button className="primary spaced" disabled={pending||opponents.some(id=>!id)}>{pending?"Đang khảo sát…":"Khảo sát tổ hợp"}</button>
    </form>
    {error&&<p className="notice spaced" role="alert">{error}</p>}
    {result&&<section className="panel pad spaced"><h2>Kết quả theo đối thủ đã chọn</h2>
      <p className="muted">{result.candidates} tổ hợp · {result.trialsPerTeam} trận mỗi đội · Seed {result.seed} · Hệ số {result.scale} · v{result.version} / Engine {result.engineVersion}</p>
      <div className="table-wrap"><table><thead><tr><th>Đội hình</th><th>Thắng</th><th>Hòa</th><th>Thua</th></tr></thead>
      <tbody>{result.leaders.map(row=><tr key={row.ids.join("/")}>
        <td>{row.ids.map(id=>pool.find(p=>p.id===id)?.name).join(" · ")}</td><td>{row.wins}</td><td>{row.draws}</td><td>{row.losses}</td></tr>)}</tbody></table></div></section>}
  </>;
}

export function Ranked({data,team,open}:{data:Catalog;team:boolean;open:(id:string)=>void}) {
  const [filter,setFilter]=useState("");
  if (team) return <TeamRanking data={data}/>;
  return <><Heading title="Xếp hạng Pokémon" description="Chưa đủ dữ liệu đã xác minh để xếp tier sức mạnh tổng hợp."/>
    <div className="notice">Trạng thái Unranked áp dụng cho các hồ sơ trong phiên bản này. Chỉ số cơ bản có thể đối chiếu riêng trong Pokédex.</div>
    <div className="panel filters spaced"><label className="search-field"><Search size={17}/><input aria-label="Lọc theo tên" placeholder="Lọc hồ sơ Unranked…" value={filter} onChange={e=>setFilter(e.target.value)}/></label></div>
    <div className="panel spaced"><ProfileTable rows={data.profiles.filter(p=>fold(p.name).includes(fold(filter)))} open={open}/></div></>;
}

const strategyNames:Record<string,string> = {balanced:"Cân bằng",focus:"Tập trung mục tiêu",defensive:"Phòng thủ"};

function TeamRanking({data}:{data:Catalog}) {
  const {report,error}=useTeamBenchmark();
  const [edition,setEdition]=useState("unified");
  const [researchScenario,setResearchScenario]=useState("all");
  const [historicScenario,setHistoricScenario]=useState("baseline");
  const [query,setQuery]=useState("");
  const [pairTeam,setPairTeam]=useState("");
  const historic = useMemo(()=>historicalMatches(data.sections.find(s=>s.id==="19")?.body??""),[data.sections]);
  const current = edition==="current";
  const compatible = report?.sourceVersion===data.version && report.engineVersion===data.engine.version
    && report.sourceSha256===data.documents.base.sha256 && report.mechanicsSha256===data.documents.mechanics.sha256;
  const cumulative=useMemo(()=>aggregateMatches(report?.scenarios??[]),[report]);
  const researchScenarios = compatible ? [
    {id:"all",matches:cumulative,label:`Tổng hợp ${report.scenarios.length} kịch bản`},
    ...report.scenarios.map(s=>({id:s.id, matches:s.matches,label:`Hệ số ${number(s.scale)} · ${strategyNames[s.strategy]}`})),
  ] : [];
  const scenarios = edition==="unified" ? [] : current ? researchScenarios : historic.map(s=>({...s,label:s.id}));
  const selected = current ? researchScenario : historicScenario;
  const rows = (scenarios.find(s=>s.id===selected)??scenarios[0])?.matches??[];
  const scores = useMemo(()=>rankTeams(rows),[rows]);
  const lineups = new Map((current?report?.lineups??[]:data.teams).map(t=>[t.id,t]));
  const profiles = new Map(data.profiles.map(p=>[p.id,p.name]));
  const name = (id:string)=>lineups.get(id)?.name??id;
  const members = (id:string)=>(lineups.get(id)?.ids??[]).map(p=>profiles.get(p)??p).join(" · ");
  const leaders = scores.filter(row=>row.rank===1).map(row=>name(row.id));
  const games = rows.reduce((sum,row)=>sum+row.aWins+row.bWins+row.draws,0);
  const visibleScores = scores.filter(row=>fold(name(row.id)+" "+members(row.id)).includes(fold(query.trim())));
  const chosenPairTeam = pairTeam || (current?scores[0]?.id??"*":"*");
  const pairs = chosenPairTeam==="*" ? rows : rows.filter(m=>m.a===chosenPairTeam||m.b===chosenPairTeam);
  return <><Heading title="Benchmark đội hình lưu trữ" description="Đối chiếu các bảng điểm của những phiên bản benchmark trước."/>
    <section className="panel pad spaced"><div className="split">
      <label className="field">Phiên bản benchmark<select value={edition} onChange={e=>{setEdition(e.target.value);setPairTeam("");setQuery("");}}>
        <option value="unified">Unified Mechanics v4.1</option><option value="current">Lưu trữ roster-1.0</option><option value="historical">Lịch sử v1.7</option>
      </select></label>
      <label className="field">Kịch bản benchmark<select disabled={!scenarios.length} value={selected}
        onChange={e=>(current?setResearchScenario:setHistoricScenario)(e.target.value)}>
        {scenarios.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}
      </select></label>
    </div>
    {current&&compatible&&<p className="muted">{scores.length} đội · {report.profileCount} Pokémon · {report.repeatCount} lượt dùng trùng · {number(games)} trận · {report.countPerPair} trận/cặp mỗi kịch bản</p>}
    {current&&!compatible&&<p className="notice" role="status">{error || (report?"Benchmark chưa khớp phiên bản dữ liệu và engine hiện hành.":"Đang tải benchmark…")}</p>}
    {edition==="unified"&&<p className="notice">{releaseGate.reason} Bảng xếp hạng v4.1 chính thức chưa mở. <a href="#experimental-ranking">Mở xếp hạng thử nghiệm</a></p>}
    {edition==="historical"&&<p className="muted">Benchmark lịch sử v1.7 theo mục 19. <RefLink section="19"/></p>}
    </section>
    {!!scores.length&&<section className="panel pad spaced"><h2>{leaders.length===1?"Đội dẫn đầu":"Đồng hạng nhất"} · {leaders.join(", ")}</h2>
      <p className="muted">{current&&selected==="all"?"Điểm tổng hợp tính ngang nhau giữa các kịch bản. Các kịch bản dùng lại cùng bộ seed.":"Kết quả xếp hạng áp dụng trong kịch bản mô phỏng đang chọn."}</p>
      <label className="field spaced">Tìm đội hoặc Pokémon<input value={query} onChange={e=>setQuery(e.target.value)} /></label>
      <div className="table-wrap"><table><thead><tr><th>Hạng</th><th>Đội</th><th>Trận</th><th>Thắng</th><th>Thua</th><th>Hòa</th><th>Điểm</th><th>Tỷ lệ thắng</th></tr></thead><tbody>
        {visibleScores.map(row=><tr key={row.id}><td>{row.rank}</td><td><a href={`#team/${current?"benchmark-":""}${row.id}`}>{name(row.id)}</a>
          {current&&!row.id.startsWith("roster-")&&<div className="muted">{members(row.id)}</div>}
        </td><td>{row.played}</td><td>{row.wins}</td><td>{row.losses}</td><td>{row.draws}</td>
          <td>{row.points}</td><td>{number(100*row.wins/row.played)}%</td></tr>)}
      </tbody></table></div>
      {!visibleScores.length&&<p>Không tìm thấy đội phù hợp.</p>}
    </section>}
    {!!rows.length&&<section className="panel pad spaced"><h2>Đối đầu từng cặp</h2>
      <label className="field spaced">Đối đầu của đội<select value={chosenPairTeam} onChange={e=>setPairTeam(e.target.value)}>
        <option value="*">Tất cả · {rows.length} cặp</option>
        {scores.map(row=><option key={row.id} value={row.id}>{name(row.id)}</option>)}
      </select></label>
      <div className="table-wrap"><table><thead><tr><th>Đội A</th><th>Đội B</th><th>A thắng</th><th>B thắng</th><th>Hòa</th><th>Hành động TB</th></tr></thead>
      <tbody>{pairs.map(row=><tr key={`${row.a}:${row.b}`}><td>{name(row.a)}</td><td>{name(row.b)}</td>
        <td>{row.aWins}</td><td>{row.bWins}</td><td>{row.draws}</td><td>{number(row.meanActions)}</td></tr>)}</tbody></table></div>
    </section>}
    {current&&compatible&&<section className="panel pad spaced"><h2>Phạm vi benchmark</h2>
      <p>Đội cuối hoàn tất bằng {report.lineups.flatMap(t=>t.reused).map(id=>profiles.get(id)??id).join(", ")} sau khi đã dùng toàn bộ Pokémon chưa có đội.</p>
      <p className="muted">Mô hình {report.modelVersion} · Engine v{report.engineVersion} · Dữ liệu v{report.sourceVersion} · Seed đầu {report.seed}</p>
      <details className="record spaced"><summary>Giả định mô hình</summary><ul className="readable">{report.assumptions.map(note=><li key={note}>{note}</li>)}</ul></details>
      <a className="text-button" href={teamBenchmarkUrl} download>Tải đội hình, build và kết quả JSON</a>
    </section>}
  </>;
}
