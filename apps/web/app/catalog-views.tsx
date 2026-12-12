"use client";
import { displayPokemonName, displayCombatText } from "./display-terms";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Database, Grid2X2, List, Search } from "lucide-react";
import { Catalog, categories, fold, Profile, Rule, ruleStatus, Stat, stats, tags } from "./data";
import { getLoadout, selectBranch } from "./storage";
import { ProfileTable, RefLink, Stage } from "./lab";
import { compareDexProfiles, defaultDexDirection, nextDexSort, type DexSortKey, type DexSortState } from "./dex-sort";

export function Heading({title,description}:{title:string;description:string}) {
  return <div className="page-heading"><h1>{title}</h1><p>{description}</p></div>;
}
export function Picker({profiles,value,onChange,label,exclude=[]}:{profiles:Profile[];value:string;onChange:(v:string)=>void;label:string;exclude?:string[]}) {
  return <label className="field">{label}<select value={value} onChange={e=>onChange(e.target.value)}>
    <option value="">Chọn hồ sơ</option>{profiles.filter(p=>p.id===value||!exclude.includes(p.id)).map(p=><option key={p.id} value={p.id}>{displayPokemonName(p.name)} · {p.stage}</option>)}
  </select></label>;
}
function RuleNote({rule}:{rule:Rule}) {
  return <p className="notice spaced"><strong>{rule.code ? `${rule.code} · ${ruleStatus[rule.source.status]??rule.source.status}` : "Ghi chú nguồn"}</strong> · {displayCombatText(rule.description)} <RefLink {...rule.source}/></p>;
}
function ProfileDetail({p,data}:{p:Profile;data:Catalog}) {
  const [tab,setTab]=useState(p.breakthrough?"breakthrough":"overview");
  const coverage=data.engine.profiles[p.id];
  return <>
    <a className="text-button back" href="#dex"><ArrowLeft size={16}/> Pokédex</a>
    <section className="panel detail-head"><div className="eyebrow"><Database size={15}/> HỒ SƠ NGUỒN</div><h1>{displayPokemonName(p.name)}</h1>
      <div className="pill-row"><Stage stage={p.stage}/>{p.types.map(type=><span className="chip neutral" key={type}>{type}</span>)}{!p.types.length&&<span className="chip neutral">Hệ chưa xác định</span>}
        {p.confirmation&&<span className="chip mint">Hệ đã xác nhận</span>}
        <span className="chip neutral">{coverage?(coverage.origin==="game"?"Lõi game · dữ liệu game":"Lõi game · kỹ năng repo"):data.engine.excluded[p.id]??"Chưa chạy trong lõi game"}</span>
        {p.archiveOnly&&<span className="chip amber">Hồ sơ lịch sử</span>}{p.typeSource&&<RefLink {...p.typeSource}/>}<RefLink {...p.source}/></div>
    </section>
    <div className="tabs" aria-label="Thông tin hồ sơ">{[["overview","Tổng quan"],["skills","Kỹ năng gốc"],...(p.breakthrough?[["breakthrough","Đột phá v1.0"]]:[]),["analysis","Phân tích"],["history","Nguồn & phiên bản"]].map(([key,label])=><button key={key} className={tab===key?"active":""} onClick={()=>setTab(key)}>{label}</button>)}</div>
    {tab==="overview"&&<section className="panel pad"><h2>Chỉ số cơ bản</h2><div className="stat-grid">{[...stats.map(([key,label])=>[label,p.stats[key]] as const),["BST",p.bst]].map(([label,value])=><div className="stat-card" key={label}><small>{label}</small><strong>{value??"—"}</strong></div>)}</div><p className="muted">Trạng thái hồ sơ {p.identity} · <RefLink {...p.statsSource}/></p>
    {p.mechanicsRules?.map(rule=><RuleNote key={rule.id} rule={rule}/>)}
    {p.previousStats&&<details className="record spaced"><summary>Chỉ số hồ sơ nền v{p.previousStats.source.version}</summary>
      <div className="record-body"><p>{stats.map(([key,label])=>`${label} ${p.previousStats!.values[key]}`).join(" · ")} · BST {p.previousStats.bst}</p><RefLink {...p.previousStats.source}/></div></details>}
    {p.aliases.length>0&&<p>Tên nguồn / alias · {p.aliases.join(", ")}</p>}</section>}
    {tab==="skills"&&<section className="panel pad"><h2>Kỹ năng và bị động</h2><p className="muted">Ô Pro chỉ được gán khi có bằng chứng. Dấu — chỉ trường chưa có giá trị chuẩn hóa.</p>
      <div className="list">{p.skills.map(s=><details className="record" key={s.id}><summary><strong>{displayCombatText(s.name)}</strong><span className="chip neutral">{categories[s.category]??s.category}</span></summary>
      <div className="record-body"><p className="muted">{[s.type,s.target,s.damageKind,s.power===null?null:`Uy lực ${s.power}`,s.cooldown===null?null:`CD ${s.cooldown}`].filter(Boolean).join(" · ")||displayCombatText(s.metadata)||"—"}</p>
      {s.resolutions?.map(rule=><RuleNote key={rule.id} rule={rule}/>)}
      {s.resolutions?.length?<details className="spaced"><summary>Mô tả nguồn để đối chiếu</summary><p>{displayCombatText(s.description)}</p></details>:<p>{displayCombatText(s.description)}</p>}<div className="pill-row"><RefLink {...s.source}/><span className="chip neutral">{s.source.status}</span>
      {coverage?.moves.includes(s.name)&&<span className="chip mint">Có trong lõi game</span>}</div></div></details>)}</div></section>}
    {tab==="breakthrough"&&p.breakthrough&&<Breakthrough profile={p}/>}
    {tab==="analysis"&&<section className="panel pad"><h2>Tín hiệu cơ chế</h2><p className="muted">Các cụm từ có trong mô tả nguồn. Cần đọc điều kiện kích hoạt để đánh giá tác dụng.</p>
      <div className="pill-row">{p.mentions.map(key=><span className="chip mint" key={key}>{displayCombatText(tags[key])}</span>)}</div>
      <p>{coverage?`Lõi game dùng ${coverage.moves.length} kỹ năng cấp 50 (${coverage.origin==="game"?"theo dữ liệu game":"do repo viết theo hồ sơ"}).`:"Hồ sơ chưa chạy được trong lõi game."}</p></section>}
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
      return <article className="record pad" key={displayCombatText(slot.label)}><div className="pill-row"><h3>{displayCombatText(slot.label)}</h3>
        <RefLink {...slot.source}/>{chosen&&<span className="chip mint">Đã chọn · {displayCombatText(chosen.name)}</span>}</div>
        {branch?<><label className="field spaced">Xem nhánh · {displayCombatText(slot.label)}<select disabled={!ready||writing} value={branch.id} onChange={e=>setPreview({...preview,[key]:e.target.value})}>
          {slot.choices.map(b=><option value={b.id} key={b.id}>Nhánh {b.branch} · {displayCombatText(b.name)}</option>)}</select></label>
          <p className="muted">{[branch.type,branch.target,branch.damageKind,branch.power===null?null:`Uy lực ${branch.power}`,branch.cooldown===null?null:`CD ${branch.cooldown}`].filter(Boolean).join(" · ")}</p>
          {branch.resolutions.map(rule=><RuleNote key={rule.id} rule={rule}/>)}
          {branch.resolutions.length?<details className="spaced"><summary>Mô tả nguồn để đối chiếu</summary><p>{displayCombatText(branch.description)}</p></details>:<p>{displayCombatText(branch.description)}</p>}
          <div className="pill-row spaced"><RefLink {...branch.source}/><button className="secondary" disabled={!ready||writing||chosen?.id===branch.id}
            onClick={async()=>{setError("");setWriting(true);try{setChoices(await selectBranch(profile.id,key,branch.id));}
            catch{setError("Không thể lưu nhánh trong trình duyệt.");}finally{setWriting(false);}}}>Dùng nhánh này</button></div></>:<>
          <p><strong>{displayCombatText(original?.name)}</strong> <span className="chip neutral">Kỹ năng gốc</span></p><p>{displayCombatText(original?.description)}</p>
          {original&&<p><RefLink {...original.source}/></p>}</>}
      </article>;
    })}</div>
  </section>;
}

export function Dex({data,id,open,quick=false}:{data:Catalog;id?:string;open:(id:string)=>void;quick?:boolean}) {
  const [query,setQuery]=useState(""),[stage,setStage]=useState(""),[type,setType]=useState(""),[dynamax,setDynamax]=useState(""),
    [status,setStatus]=useState(""),[mechanic,setMechanic]=useState(""),[sort,setSort]=useState<DexSortState>({key:"name",direction:"asc"}),
    [min,setMin]=useState(""),[grid,setGrid]=useState(false),[upgraded,setUpgraded]=useState(false);
  const result=useMemo(()=>data.profiles.filter(p=>
    fold([displayPokemonName(p.name),p.name,...p.aliases].join(" ")).includes(fold(query.trim()))&&(!stage||p.stage===stage)&&
    (!type||p.types.includes(type))&&(!dynamax||p.dynamax===(dynamax==="yes"))&&(!status||p.identity===status)&&
    (!upgraded||!!p.breakthrough)&&(!mechanic||p.mentions.includes(mechanic))&&(!min||(p.bst??-1)>=Number(min))
  ).sort((a,b)=>compareDexProfiles(a,b,sort)),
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
      <label className="field">Sắp xếp<select aria-label="Sắp xếp" value={sort.key} onChange={e=>{const key=e.target.value as DexSortKey;setSort(current=>current.key===key?current:{key,direction:defaultDexDirection(key)});}}><option value="name">Tên</option><option value="bst">BST</option>{stats.map(([key,label])=><option value={key} key={key}>{label}</option>)}</select></label></>}
    </div>
    {quick?<div className="quick-results">{result.slice(0,12).map(p=><button key={p.id} onClick={()=>open(p.id)}>{displayPokemonName(p.name)}<Stage stage={p.stage}/><ArrowRight size={15}/></button>)}{!result.length&&<p className="empty">Không có kết quả.</p>}</div>:
    <><div className="section-title"><span className="muted">{result.length} kết quả</span><div className="segmented">
      <button className={!grid?"active":""} onClick={()=>setGrid(false)} aria-label="Dạng bảng"><List size={17}/></button>
      <button className={grid?"active":""} onClick={()=>setGrid(true)} aria-label="Dạng lưới"><Grid2X2 size={16}/></button></div></div>
    {grid?<div className="team-grid">{result.map(p=><button className="team-card panel" onClick={()=>open(p.id)} key={p.id}><Stage stage={p.stage}/><strong>{displayPokemonName(p.name)}</strong><p>{p.types.join(" / ")||"Hệ chưa xác định"} · BST {p.bst??"—"}</p></button>)}{!result.length&&<p className="empty">Không có kết quả.</p>}</div>:
      <div className="panel"><ProfileTable rows={result} open={open} sort={sort} onSort={key=>setSort(current=>nextDexSort(current,key))}/></div>}</>}
  </>;
}
