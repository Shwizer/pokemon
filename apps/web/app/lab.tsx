"use client";

import { useEffect, useState } from "react";
import {
  Activity, ArrowDownToLine, ArrowRight, Atom, BookOpen, ChevronRight, CircleHelp, Database,
  FlaskConical, GitCompareArrows, History, LayoutDashboard, ListChecks, Menu, Moon, PanelTop,
  Search, Settings, ShieldCheck, Sun, Swords, Target, Trophy, Users, Video, X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Catalog, DATA_VERSION, DocumentKind, number, Profile, sourceUrl } from "./data";
import { loadCatalog } from "./storage";
import { ReleaseRankingView,TeamResearchView } from "./research-release-views";
import { ExperimentalRankingView, GameEvidenceView } from "./experimental-views";
import { supportedIds } from "./research/unified/skills";
import { Audit, Builder, Compare, Dex, HistoryView, Mechanics, Ranked, ReplayView, Simulator, SettingsView } from "./views";

const groups: {label:string;items:[string,string,LucideIcon][]}[] = [
  {label:"KHÔNG GIAN LÀM VIỆC", items:[
    ["overview","Tổng quan",LayoutDashboard],["dex","Pokédex",Database],["compare","So sánh Pokémon",GitCompareArrows],["tier","Xếp hạng Pokémon",Trophy],
  ]},
  {label:"PHÂN TÍCH PVP", items:[
    ["team","Lập đội",Users],["team-rank","Xếp hạng đội hình",ListChecks],["experimental-ranking","Xếp hạng thử nghiệm",FlaskConical],["counter","So sánh khắc chế",Target],
    ["simulation","Mô phỏng trận đấu",Swords],["replay","Xem lại trận đấu",Video],
    ["team-comparison","So sánh đội hình",GitCompareArrows],["experimental-optimizer","Tối ưu đội thử nghiệm",FlaskConical],
    ["experimental-sweep","Quét đội hình thử nghiệm",Target],["optimizer","Tối ưu đội chính thức",FlaskConical],
  ]},
  {label:"DỮ LIỆU & QUẢN TRỊ", items:[
    ["mechanics","Cơ chế chiến đấu",BookOpen],["game-evidence","Dữ liệu thực chiến",Database],["audit","Kiểm toán dữ liệu",ShieldCheck],["history","Lịch sử cập nhật",History],
    ["admin","Quản trị",PanelTop],["settings","Cài đặt",Settings],
  ]},
];

export function Stage({stage}:{stage:string}) {
  const cls = stage.includes("CH") ? "mint" : stage.includes("BC") ? "amber" : "violet";
  return <span className={`chip ${cls}`}>{stage}</span>;
}
export function RefLink({section,line,document="base"}:{section:string;line?:number;document?:DocumentKind}) {
  const route = {base:"", breakthrough:"bt-", mechanics:"pvp-"}[document];
  const label = {base:"§", breakthrough:"Đột phá", mechanics:"PvP"}[document];
  return <a className="ref" href={`#mechanics/${route}${section.split(".")[0]}${line?`/${line}`:""}`}>{label} {section}{line ? ` · dòng ${line}` : ""}</a>;
}
export function ProfileTable({rows,open}:{rows:Profile[];open:(id:string)=>void}) {
  return <div className="table-wrap"><table><thead><tr><th>Pokémon</th><th>Dạng</th><th>HP</th><th>DAM</th><th>CRIT</th><th>DEF</th><th>ARM</th><th>Speed</th><th>BST</th><th><span className="sr-only">Chi tiết</span></th></tr></thead><tbody>
    {rows.map(p=><tr key={p.id}><td><button className="profileName" onClick={()=>open(p.id)}>{p.name}</button></td><td><Stage stage={p.stage}/></td>
      {Object.entries(p.stats).length > 0 && (["hp","dam","crit","def","arm","speed"] as const).map(stat=><td key={stat}>{p.stats[stat] ?? "—"}</td>)}
      <td className="mono green">{p.bst ?? "—"}</td><td><button className="icon-button" onClick={()=>open(p.id)} aria-label={`Xem ${p.name}`}><ChevronRight size={16}/></button></td></tr>)}
  </tbody></table>{!rows.length && <p className="empty">Không tìm thấy hồ sơ phù hợp.</p>}</div>;
}

function Overview({data,navigate}:{data:Catalog;navigate:(path:string)=>void}) {
  const skills = data.profiles.reduce((sum,p)=>sum+p.skills.length,0);
  const openIssues = data.issues.filter(i=>i.state==="OPEN");
  const missing = data.profiles.filter(p=>p.bst===null).length;
  const featured = [...data.profiles].sort((a,b)=>(b.bst??-1)-(a.bst??-1)).slice(0,5);
  const stageCounts = [
    ["Cộng hưởng",data.profiles.filter(p=>p.resonant).length,"mint"],
    ["Bá chủ",data.profiles.filter(p=>p.stage.includes("BC")).length,"violet"],
    ["Dạng khác",data.profiles.filter(p=>!p.resonant&&!p.stage.includes("BC")).length,"amber"]
  ] as const;
  const metrics = [
    {label:"Hồ sơ nguồn",value:data.profiles.length,icon:Database,detail:`${missing} hồ sơ thiếu chỉ số`,color:"mint", href:"dex"},
    {label:"Mục kỹ năng",value:skills,icon:Activity,detail:"Có vị trí trích dẫn",color:"violet", href:"dex"},
    {label:"Vấn đề đang mở",value:openIssues.length,icon:ShieldCheck,detail:`${openIssues.filter(i=>i.severity==="HIGH").length} mức cao`,color:"amber", href:"audit"},
    {label:"Hồ sơ mô phỏng",value:supportedIds.length,icon:Swords,detail:"Combat Engine v4.1 · Nghiên cứu 3v3",color:"blue", href:"simulation"},
  ];
  return <>
    <section className="hero"><div className="hero-content">
      <span className="eyebrow"><span className="live-dot"/> PHÒNG NGHIÊN CỨU PVP</span>
      <h1>Pokeland Legends <em>Lab</em></h1>
      <p>Tra cứu dữ liệu Pokémon, khảo sát cơ chế chiến đấu<br className="desktop-break"/> và thử nghiệm các đội hình PvP.</p>
      <div className="actions"><button className="primary" onClick={()=>navigate("dex")}><Database size={16}/> Khám phá Pokédex <ArrowRight size={16}/></button>
        <button className="secondary" onClick={()=>navigate("simulation")}><FlaskConical size={16}/> Mô phỏng trận đấu</button></div>
    </div><div className="hero-graphic" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/>
      <div className="orbit orbit-three"/><div className="orbit orbit-four"/><div className="graphic-axis"/><div className="graphic-cross"/>
      <div className="orb-center"><Atom size={47} strokeWidth={1}/></div><i className="orbit-dot dot-one"/><i className="orbit-dot dot-two"/><i className="orbit-dot dot-three"/>
      </div></section>
    <div className="section-title"><h2>Chỉ số dữ liệu</h2><span className="muted mono">NGUỒN V{data.version}</span></div>
    <div className="metrics">{metrics.map(({icon:Icon,...m})=><button key={m.label} className="metric panel" onClick={()=>navigate(m.href)}>
      <span className={`metric-icon ${m.color}`}><Icon size={18}/></span><span className="metric-label">{m.label}</span><strong>{number(m.value)}</strong><small>{m.detail}</small></button>)}</div>
    <div className="dashboard-grid">
      <section className="panel"><div className="panel-head"><div><h2>Hồ sơ nổi bật</h2><p>Chỉ số cơ bản theo BST</p></div><button className="text-button" onClick={()=>navigate("dex")}>Pokédex <ArrowRight size={15}/></button></div>
        <div className="table-wrap"><table className="compact"><thead><tr><th>Pokémon</th><th>Dạng</th><th>HP</th><th>Speed</th><th>BST</th></tr></thead><tbody>
        {featured.map(p=><tr key={p.id}><td><button className="profileName" onClick={()=>navigate(`dex/${p.id}`)}>{p.name}</button></td><td><Stage stage={p.stage}/></td><td>{p.stats.hp}</td><td>{p.stats.speed}</td><td className="mono green">{p.bst}</td></tr>)}</tbody></table></div></section>
      <section className="panel coverage"><div className="panel-head"><div><h2>Phân bố hồ sơ</h2><p>Theo cấp tiến hóa đã ghi nhận</p></div><Activity size={18} className="muted"/></div>
        <div className="layer-body"><div className="stack" aria-label="Phân bố hồ sơ">{stageCounts.map(([name,count,color])=><div className={color} key={name} style={{flex:count}}/>)}</div>
        {stageCounts.map(([name,count,color])=><div className="legend" key={name}><span className={`legend-dot ${color}`}/><span>{name}</span><strong>{count}</strong></div>)}
        <div className="coverage-note"><CircleHelp size={15}/> Hồ sơ nguồn có thể cùng thuộc một dạng Pokémon.</div></div></section>
    </div>
    <div className="section-title"><h2>Đội hình tham chiếu</h2><button className="text-button" onClick={()=>navigate("team")}>Lập đội <ArrowRight size={15}/></button></div>
    <div className="team-grid">{data.teams.map(team=><button className="team-card panel" key={team.name} onClick={()=>navigate(`team/${team.id}`)}><div className="team-line"><Users size={17}/><ChevronRight size={17}/></div><strong>{team.name}</strong><p>{team.ids.map(id=>data.profiles.find(p=>p.id===id)?.name).join(" · ")}</p></button>)}</div>
  </>;
}

export default function Lab() {
  const [path,setPath]=useState("overview"), [data,setData]=useState<Catalog>(), [error,setError]=useState("");
  const [mobile,setMobile]=useState(false), [light,setLight]=useState(false), [quick,setQuick]=useState(false);
  const refresh = () => loadCatalog().then(payload=>{setData(payload);setError("");}).catch(e=>setError(e.message));
  useEffect(()=>{
    const hash=()=>{setPath(location.hash.slice(1)||"overview");setMobile(false);setQuick(false);window.scrollTo(0,0);};
    const keys=(e:KeyboardEvent)=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();setQuick(v=>!v);}if(e.key==="Escape"){setQuick(false);setMobile(false);}};
    hash();
    setLight(localStorage.getItem("pokeland-theme")==="light");
    void refresh();
    window.addEventListener("hashchange",hash);
    window.addEventListener("keydown",keys);
    return ()=>{window.removeEventListener("hashchange",hash);window.removeEventListener("keydown",keys);};
  },[]);
  useEffect(()=>{document.documentElement.dataset.theme=light?"light":"dark";},[light]);
  const toggle=()=>{setLight(!light);localStorage.setItem("pokeland-theme",light?"dark":"light");};
  const [view,id,line] = path.split("/");
  const selected = groups.flatMap(g=>g.items).find(item=>item[0]===view)?.[1] ?? "Tổng quan";
  const navigate=(p:string)=>{location.hash=p;};
  const open=(key:string)=>navigate(`dex/${key}`);
  return <div className="shell">
    {mobile&&<button className="scrim" onClick={()=>setMobile(false)} aria-label="Đóng điều hướng"/>}
    <aside className={`sidebar ${mobile?"shown":""}`}>
      <a className="brand" href="#overview"><span className="brand-icon"><Atom size={25}/></span><span><strong>Pokeland Lab</strong><small>LEGENDS RESEARCH</small></span></a>
      <nav aria-label="Điều hướng chính">{groups.map(group=><div className="nav-group" key={group.label}><small>{group.label}</small>
        {group.items.map(([key,label,Icon])=><a key={key} className={view===key?"active":""} aria-current={view===key?"page":undefined} href={`#${key}`}><Icon size={17}/><span>{label}</span></a>)}</div>)}</nav>
      <div className="sidebar-footer"><span className="live-dot"/><span><strong>Dữ liệu v{data?.version??DATA_VERSION}</strong><small>Cơ chế PvP v2.0</small></span></div>
    </aside>
    <div className="workspace">
      <header className="topbar"><div className="breadcrumb"><button className="icon-button mobile-menu" onClick={()=>setMobile(true)} aria-label="Mở điều hướng"><Menu size={20}/></button><span>Không gian làm việc</span><ChevronRight size={14}/><strong>{selected}</strong></div>
        <div className="header-actions"><button className="quick" onClick={()=>setQuick(true)}><Search size={16}/><span>Tìm Pokémon</span><kbd>Ctrl K</kbd></button><button className="icon-button theme" onClick={toggle} aria-label="Đổi giao diện">{light?<Moon size={17}/>:<Sun size={17}/>}</button></div></header>
      <main>
        {error && <div className="notice" role="alert">{error} <button className="secondary" onClick={refresh}>Thử lại</button></div>}
        {!data && !error && <p role="status" className="empty">Đang tải dữ liệu nguồn…</p>}
        {data && <>
          {view==="overview"&&<Overview data={data} navigate={navigate}/>}
          {view==="dex"&&<Dex data={data} id={id} open={open}/>}
          {(view==="compare"||view==="counter")&&<Compare key={view} data={data} counter={view==="counter"} open={open}/>}
          {(view==="team"||view==="optimizer")&&<Builder key={path} data={data} preset={id} optimizer={view==="optimizer"} open={open}/>}
          {(view==="tier"||view==="team-rank")&&<Ranked data={data} team={view==="team-rank"} open={open}/>}
          {view==="experimental-ranking"&&<ReleaseRankingView data={data}/>}
          {view==="experimental-v40"&&<ExperimentalRankingView data={data}/>}
          {(view==="experimental-optimizer"||view==="experimental-sweep"||view==="team-comparison")&&
            <TeamResearchView key={view} data={data} mode={view==="experimental-optimizer"?"optimize":view==="experimental-sweep"?"sweep":"compare"}/>}
          {view==="game-evidence"&&<GameEvidenceView/>}
          {view==="simulation"&&<Simulator data={data} navigate={navigate} onComplete={refresh}/>}
          {view==="replay"&&<ReplayView data={data} id={id} navigate={navigate}/>}
          {view==="mechanics"&&<Mechanics data={data} section={id} line={line}/>}
          {(view==="audit"||view==="admin")&&<Audit data={data} admin={view==="admin"} refresh={refresh}/>}
          {view==="history"&&<HistoryView data={data}/>}
          {view==="settings"&&<SettingsView light={light} toggle={toggle} refresh={refresh}/>}
          <footer><span>Pokeland Legends Lab</span><span><a href={sourceUrl("base")}><ArrowDownToLine size={13}/> Nguồn Markdown</a> · v{data.version}</span></footer>
        </>}
      </main>
    </div>
    {quick&&<div className="modal-backdrop" onClick={()=>setQuick(false)}><div className="modal panel" role="dialog" aria-modal="true" aria-label="Tìm Pokémon" onClick={e=>e.stopPropagation()}>
      <button className="icon-button close" aria-label="Đóng" onClick={()=>setQuick(false)}><X size={19}/></button><h2>Tìm Pokémon</h2>
      {data&&<Dex data={data} open={key=>{open(key);setQuick(false);}} quick/>}
    </div></div>}
  </div>;
}
