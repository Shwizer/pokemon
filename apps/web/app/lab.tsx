"use client";

import { displayPokemonName } from "./display-terms";
import type { DexSortKey, DexSortState } from "./dex-sort";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowDownToLine, ArrowRight, Atom, BookOpen, ChevronRight, Database, ListChecks, Menu,
  Moon, Search, Settings, Sun, Swords, Users, Video, X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Catalog, DATA_VERSION, DocumentKind, number, Profile, sourceUrl } from "./data";
import { loadCatalog } from "./storage";
import { Dex } from "./catalog-views";

const LiveTeamView=dynamic(()=>import("./live-team-view").then(module=>module.LiveTeamView));
const LiveBenchmarkView=dynamic(()=>import("./live-benchmark-view").then(module=>module.LiveBenchmarkView));
const Simulator=dynamic(()=>import("./simulation-views").then(module=>module.Simulator));
const ReplayView=dynamic(()=>import("./simulation-views").then(module=>module.ReplayView));
const Mechanics=dynamic(()=>import("./data-views").then(module=>module.Mechanics));
const SettingsView=dynamic(()=>import("./data-views").then(module=>module.SettingsView));

type NavigationItem=[string,string,LucideIcon];
const primary:NavigationItem[]=[
  ["dex","Pokédex",Database],["team","Quản lý đội hình",Users],
  ["simulation","Mô phỏng trận đấu",Swords],["team-rank","Benchmark & Ranking",ListChecks],
];
const advanced:NavigationItem[]=[
  ["mechanics","Cơ chế chiến đấu",BookOpen],["replay","Xem lại trận đấu",Video],["settings","Cài đặt",Settings],
];

export function Stage({stage}:{stage:string}) {
  const cls = stage.includes("CH") ? "mint" : stage.includes("BC") ? "amber" : "violet";
  return <span className={`chip ${cls}`}>{stage}</span>;
}
export function RefLink({section,line,document="base"}:{section:string;line?:number;document?:DocumentKind|"update"}) {
  if (document==="update") return <span className="chip neutral">{section}</span>;
  const route = {base:"", breakthrough:"bt-", mechanics:"pvp-"}[document];
  const label = {base:"§", breakthrough:"Đột phá", mechanics:"PvP"}[document];
  return <a className="ref" href={`#mechanics/${route}${section.split(".")[0]}${line?`/${line}`:""}`}>{label} {section}{line ? ` · dòng ${line}` : ""}</a>;
}
const dexColumns:readonly [DexSortKey,string][]=[["hp","HP"],["dam","DAM"],["crit","CRIT"],["def","DEF"],["arm","ARM"],["speed","Speed"],["bst","BST"]];
export function ProfileTable({rows,open,sort,onSort}:{rows:Profile[];open:(id:string)=>void;sort:DexSortState;onSort:(key:DexSortKey)=>void}) {
  function header(key:DexSortKey,label:string) {
    const active=sort.key===key;
    const Icon=active?(sort.direction==="asc"?ArrowUp:ArrowDown):ArrowUpDown;
    return <th key={key} scope="col" aria-sort={active?(sort.direction==="asc"?"ascending":"descending"):undefined}>
      <button type="button" className={`dex-sort-header${active?" active":""}`} onClick={()=>onSort(key)} aria-label={`Sắp xếp theo ${label}`} title={active?(sort.direction==="asc"?"Đảo sang giảm dần":"Đảo sang tăng dần"):"Sắp xếp theo "+label}>
        {label}<Icon size={13} aria-hidden="true"/>
      </button></th>;
  }
  return <div className="table-wrap"><table><thead><tr>{header("name","Pokémon")}<th scope="col">Dạng</th>{dexColumns.map(([key,label])=>header(key,label))}<th><span className="sr-only">Chi tiết</span></th></tr></thead><tbody>
    {rows.map(p=><tr key={p.id}><td><button className="profileName" onClick={()=>open(p.id)}>{displayPokemonName(p.name)}</button></td><td><Stage stage={p.stage}/></td>
      {Object.entries(p.stats).length > 0 && (["hp","dam","crit","def","arm","speed"] as const).map(stat=><td key={stat}>{p.stats[stat] ?? "—"}</td>)}
      <td className="mono green">{p.bst ?? "—"}</td><td><button className="icon-button" onClick={()=>open(p.id)} aria-label={`Xem ${displayPokemonName(p.name)}`}><ChevronRight size={16}/></button></td></tr>)}
  </tbody></table>{!rows.length && <p className="empty">Không tìm thấy hồ sơ phù hợp.</p>}</div>;
}

function Overview({data,navigate}:{data:Catalog;navigate:(path:string)=>void}) {
  return <>
    <section className="hero"><div className="hero-content">
      <span className="eyebrow"><span className="live-dot"/> PHÒNG NGHIÊN CỨU PVP</span>
      <h1>Pokeland Legends <em>Lab</em></h1>
      <p>Tra cứu dữ liệu Pokémon, khảo sát cơ chế chiến đấu<br className="desktop-break"/> và thử nghiệm các đội hình PvP.</p>
      <div className="actions"><button className="primary" onClick={()=>navigate("team")}><Users size={16}/> Quản lý đội hình <ArrowRight size={16}/></button>
        <button className="secondary" onClick={()=>navigate("dex")}><Database size={16}/> Pokédex</button></div>
    </div><div className="hero-graphic" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/>
      <div className="orbit orbit-three"/><div className="orbit orbit-four"/><div className="graphic-axis"/><div className="graphic-cross"/>
      <div className="orb-center"><Atom size={47} strokeWidth={1}/></div><i className="orbit-dot dot-one"/><i className="orbit-dot dot-two"/><i className="orbit-dot dot-three"/>
      </div></section>
    <div className="metrics spaced">
      <button className="metric panel" onClick={()=>navigate("team")}><span className="metric-icon mint"><Users size={18}/></span>
        <span className="metric-label">Phân đội Pokémon</span><strong>{number(data.profiles.filter(p=>!p.archiveOnly).length)}</strong>
        <small>Toàn bộ Pokédex hiện hành</small></button>
      <button className="metric panel" onClick={()=>navigate("simulation")}><span className="metric-icon blue"><Swords size={18}/></span>
        <span className="metric-label">Mô phỏng trận đấu</span><strong>{number(Object.keys(data.engine.profiles).length)}</strong><small>Dạng đã hỗ trợ</small></button>
    </div>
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
  const selected = [...primary,...advanced].find(item=>item[0]===view)?.[1] ?? "Tổng quan";
  const inAdvanced=advanced.some(([key])=>key===view);
  const navLinks=(items:NavigationItem[])=>items.map(([key,label,Icon])=>
    <a key={key} className={view===key?"active":""} aria-current={view===key?"page":undefined} href={`#${key}`}>
      <Icon size={17}/><span>{label}</span>
    </a>);
  const navigate=(p:string)=>{location.hash=p;};
  const open=(key:string)=>navigate(`dex/${key}`);
  return <div className="shell">
    {mobile&&<button className="scrim" onClick={()=>setMobile(false)} aria-label="Đóng điều hướng"/>}
    <aside className={`sidebar ${mobile?"shown":""}`}>
      <a className="brand" href="#overview"><span className="brand-icon"><Atom size={25}/></span><span><strong>Pokeland Lab</strong><small>LEGENDS RESEARCH</small></span></a>
      <nav aria-label="Điều hướng chính">
        <div className="nav-group">{navLinks(primary)}</div>
        <details className="nav-group nav-advanced" open={inAdvanced||undefined}>
          <summary>Tài liệu và replay</summary>
          {navLinks(advanced)}
        </details>
      </nav>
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
          {(view==="team"||view==="roster")&&<LiveTeamView data={data} onCatalog={setData}/>}
          {view==="dex"&&<Dex data={data} id={id} open={open}/>}
          {view==="team-rank"&&<LiveBenchmarkView data={data} onCatalog={setData}/>}
          {view==="simulation"&&<Simulator data={data} navigate={navigate} onComplete={refresh}/>}
          {view==="replay"&&<ReplayView data={data} id={id} navigate={navigate}/>}
          {view==="mechanics"&&<Mechanics data={data} section={id} line={line}/>}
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
