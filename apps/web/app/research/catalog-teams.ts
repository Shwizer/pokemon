import type { Catalog, Profile, Ref, Skill } from "../data";
import { fold } from "../data.ts";
import { teamProblem } from "./engine.ts";
import { buildRosterModel } from "./roster-model.ts";
import { effectiveness } from "./type-chart.ts";
import { teamSynergies } from "./unified/team-synergy.ts";

export type TeamEvidence={
  kind:"named"|"typed"|"conditional"|"support";
  from:string; to:string; text:string; source:Ref;
};
const byIdOrder=(a:string,b:string)=>a.localeCompare(b,"en");
const pairKey=(a:string,b:string)=>[a,b].sort(byIdOrder).join("/");
function normalize(text:string) {return fold(text).replace(/[^a-z0-9 +%.-]/g," ").replace(/\s+/g," ").trim();}
function nameKey(text:string) {return normalize(text).replace(/[.-]/g," ").replace(/\s+/g," ").trim();}

function selectedSkills(profile:Profile):Skill[] {
  const slots=profile.breakthrough?.slots??[];
  const replaced=new Set(slots.filter(slot=>slot.choices.length).map(slot=>slot.baseSkillId));
  return [...profile.skills.filter(skill=>!replaced.has(skill.id)),...slots.flatMap(slot=>slot.choices.slice(0,1))];
}

// Match a teammate in a skill condition. Keep stage qualifiers so a similarly
// named form or an ambiguous alias never silently substitutes for it.
function namedReferences(profiles:Profile[],skills:Map<string,Skill[]>) {
  const forms=new Map<string,Set<Profile>>();
  for (const profile of profiles) for (const name of [profile.name,...profile.aliases]) {
    const full=nameKey(name), bare=full.replace(/^overlord /,"");
    for (const variant of [full,bare,bare.replace(/ (ch|bc|ba chu|cong huong)( dynamax)?$/,"")]) {
      if (variant.length<4) continue;
      const set=forms.get(variant)??new Set();
      set.add(profile);
      forms.set(variant,set);
    }
  }
  const names=[...forms.keys()].sort((a,b)=>b.length-a.length);
  const matcher=new RegExp(`(?:^| )(?:co|cung|dong doi|minh va|phe ta co|ban than va) (${names.join("|")})(?: (bc|ch|ba chu|cong huong))?(?= |$)`,"g");
  const seen=new Set<string>();
  const result:TeamEvidence[]=[];
  for (const profile of profiles) for (const skill of skills.get(profile.id)!) {
    const text=nameKey(skill.description);
    for (const match of text.matchAll(matcher)) {
      const [source,alias,stage]=match;
      const before=text.slice(Math.max(0,match.index-30),match.index);
      const after=text.slice(match.index+source.length);
      if (/(?:khong|doi thu|ke dich|phe dich|muc tieu|dich)$/.test(before)||
          !/(?:\d|tang|them|giam|ap dung|bao ve|kich hoat|mien|toan phe|ke thua)/.test(after)) continue;
      const matches=[...forms.get(alias)!].filter(p=>!stage||p.stage.startsWith(["bc","ba chu"].includes(stage)?"BC":"CH"));
      if (matches.length!==1||matches[0].id===profile.id||teamProblem([profile,matches[0]])) continue;
      const key=profile.id+"/"+matches[0].id;
      if (seen.has(key)) continue;
      seen.add(key);
      result.push({kind:"named",from:profile.id,to:matches[0].id,
        text:`${skill.name}: ${skill.description}`,source:skill.source});
    }
  }
  return result;
}

const elements=["Lửa","Nước","Điện","Cỏ","Băng","Đánh","Độc","Đất","Bay","Siêu","Sâu","Đá","Hồn","Rồng","Ác","Thép","Yêu","Thường"];
const statuses=[
  {name:"Tê liệt",pattern:"te liet|gay te"},
  {name:"Ngủ",pattern:"ngu|thoi mien"},
  {name:"Cháy",pattern:"chay|dot"},
  {name:"Đóng băng",pattern:"dong bang|bang gia"},
  {name:"Choáng",pattern:"choang"},
  {name:"Toxic",pattern:"toxic|trung doc"},
];
const allies="(?:dong minh|dong doi|phe ta|toan phe|toan doi|ca doi)";
const ally=new RegExp(allies);
const protectAlly=new RegExp(
  `(?:khien|ho thuan|bao ve|bat tu|hoi hp|hoi mau|giam st)[ a-z0-9%+]{0,24}${allies}|${allies}[ a-z0-9%+]{0,16}(?:nhan (?:khien|ho thuan)|bat tu|giam st)`,
);
const rageAlly=new RegExp(
  `${allies}[ a-z0-9%+]{0,16}(?:nhan (?:[0-9]+% )?no|thieu no.+dung tuyet ky)|(?:cap no|tang no|hoi no)[ a-z0-9%+]{0,12}${allies}`,
);
const typeByName=new Map(elements.map(type=>[fold(type),type]));
const elementalNames=[...typeByName.keys()].join("|");
const typeSeparator=String.raw`\s*(?:[/,]|\bva\b|\bhoac\b)\s*`;
const typeList=`((?:${elementalNames})(?:${typeSeparator}(?:${elementalNames}))*)`;
const typedRecipients=new RegExp(
  `(?:^| )(?:(?:pet|pokemon) (?:he )?${typeList} (?:phe ta|dong minh|dong doi)|(?:dong minh|dong doi) (?:he )?${typeList})(?= |$)`,
  "g",
);
export function readTypeBuffTargets(clause:string) {
  const text=fold(clause).replace(/[^a-z0-9 /,]/g," ").replace(/\s+/g," ").trim();
  return [...new Set([...text.matchAll(typedRecipients)].flatMap(match=>
    (match[1]??match[2]).split(new RegExp(typeSeparator)).map(word=>typeByName.get(word)!)))];
}

const targetCondition=/(?:muc tieu|ke dich|dich|doi thu)(?: [a-z0-9]+){0,3} (?:dang|da bi|bi|co hieu ung)/;

function toolkit(skills:Skill[]) {
  const gives=new Map<string,Skill>(), exploits=new Map<string,Skill>(), typeSupport=new Map<string,Skill>();
  let guard:Skill|undefined,rage:Skill|undefined;
  for (const skill of skills) {
    for (const raw of skill.description.split(/[.;]/)) {
      const clause=normalize(raw).replace(/\b(?:cat chay|dot pha)\b/g,"");
      for (const {name,pattern} of statuses) {
        if (!new RegExp(`(?:^| )(?:${pattern})(?= |$)`).test(clause)) continue;
        const reacts=targetCondition.test(clause)||/(?:moi lan|neu|khi) pet dich.*chiu hieu qua xau/.test(clause);
        if (reacts&&/(?:\d+%|gap doi|them|tang|uy luc)/.test(clause)) {
          if (!exploits.has(name)) exploits.set(name,skill);
        } else if (!reacts&&!/(?:ban than|self|chiu hieu qua xau|mat hp khi|mien nhiem)/.test(clause)&&
            (new RegExp(`(?:gay|tao|gan|khien|\\d+%|dau luot)[ a-z0-9+%]{0,20}(?:${pattern})(?: |$)`).test(clause)||
             /(?:dot|te liet|choang|dong bang) (?:toan dich|dich|muc tieu)/.test(clause))&&!gives.has(name)) {
          gives.set(name,skill);
        }
      }
      if (!ally.test(clause)) continue;
      const typed=readTypeBuffTargets(raw);
      if (/(?:\+\s*\d|them|tang|bao ve|giam st|mien|khi[êe]n)/.test(clause)) {
        for (const type of typed) if (!typeSupport.has(type)) typeSupport.set(type,skill);
      }
      if (typed.length) continue;
      if (!guard&&protectAlly.test(clause)) guard=skill;
      if (!rage&&rageAlly.test(clause)) rage=skill;
    }
  }
  return {gives,exploits,typeSupport,guard,rage,usesRage:skills.some(skill=>skill.category==="rage")};
}

function linkEvidence(a:Profile,b:Profile,source:ReturnType<typeof toolkit>,target:ReturnType<typeof toolkit>):TeamEvidence[] {
  const result:TeamEvidence[]=[];
  const add=(kind:TeamEvidence["kind"],text:string,skill:Skill)=>result.push({kind,from:a.id,to:b.id,text,source:skill.source});
  const matchedBuffs=new Map<Skill,string[]>();
  for (const type of b.types) {
    const buff=source.typeSupport.get(type);
    if (buff) matchedBuffs.set(buff,[...(matchedBuffs.get(buff)??[]),type]);
  }
  for (const [buff,types] of matchedBuffs) {
    add("typed",`${buff.name} bổ trợ đồng minh hệ ${types.join("/")}.`,buff);
  }
  for (const [status,skill] of source.gives) {
    const follow=target.exploits.get(status);
    if (follow) add("conditional",`${skill.name} có thể tạo ${status} để ${follow.name} khai thác.`,skill);
  }
  if (source.rage&&target.usesRage) add("support",`${source.rage.name} có thể cấp Nộ cho đồng đội dùng Tuyệt kỹ.`,source.rage);
  if (source.guard&&target.usesRage) add("support",`${source.guard.name} có thể bảo vệ đồng đội để duy trì lượt đánh.`,source.guard);
  return result;
}

type Team={ids:string[]; borrowed:{id:string;from:number}[]; evidence:TeamEvidence[]; roleBased:boolean};
type Selection={ids:string[];evidence:TeamEvidence[]};
type Score=readonly number[];
function outranks(candidate:Score,previous:Score) {
  const i=candidate.findIndex((value,index)=>value!==previous[index]);
  return i>=0&&candidate[i]>previous[i];
}

export function catalogTeamPlan(data:Catalog) {
  const profiles=data.profiles.filter(p=>!p.archiveOnly).sort((a,b)=>byIdOrder(a.id,b.id));
  const byId=new Map(profiles.map(p=>[p.id,p]));
  const skills=new Map(profiles.map(p=>[p.id,selectedSkills(p)]));
  const kits=new Map(profiles.map(p=>[p.id,toolkit(skills.get(p.id)!)]));
  const {model}=buildRosterModel(profiles);
  const durability=(p:Profile)=>(p.stats.hp??0)*((p.stats.def??0)+(p.stats.arm??0)+400);
  const bulk=profiles.map(durability).sort((a,b)=>a-b);
  const frontlineThreshold=bulk[Math.floor(bulk.length/2)];
  const combat=new Map(profiles.map(p=>{
    const attacks=model.attacks.get(p.id)??[];
    const kit=kits.get(p.id)!;
    return [p.id,{attacks,weaknesses:elements.filter(type=>effectiveness(type,p.types)>1),
      frontline:durability(p)>=frontlineThreshold,utility:Boolean(kit.guard||kit.rage||kit.gives.size||kit.typeSupport.size)}] as const;
  }));
  const allIds=profiles.map(p=>p.id);
  const available=new Set(allIds);
  const evidence=new Map<string,TeamEvidence[]>();
  const options=new Map<string,{named:number;typed:number;condition:number;support:number;cover:number}>();
  const names=namedReferences(profiles,skills);
  for (const record of names) {
    const key=pairKey(record.from,record.to);
    evidence.set(key,[...(evidence.get(key)??[]),record]);
  }
  for (let i=0;i<profiles.length;i++) for (const b of profiles.slice(i+1)) {
    const a=profiles[i],key=pairKey(a.id,b.id);
    const paired=evidence.get(key)??[];
    const effects=[...linkEvidence(a,b,kits.get(a.id)!,kits.get(b.id)!),...linkEvidence(b,a,kits.get(b.id)!,kits.get(a.id)!)];
    const combined=[...paired,...effects];
    evidence.set(key,combined);
    const ax=combat.get(a.id)!,bx=combat.get(b.id)!;
    const cover=ax.weaknesses.filter(type=>b.types.length&&effectiveness(type,b.types)<1).length+
      bx.weaknesses.filter(type=>a.types.length&&effectiveness(type,a.types)<1).length-
      ax.weaknesses.filter(type=>bx.weaknesses.includes(type)).length;
    options.set(key,{named:paired.length,typed:effects.filter(e=>e.kind==="typed").length,
      condition:effects.filter(e=>e.kind==="conditional").length,
      support:effects.filter(e=>e.kind==="support").length,cover});
  }
  const teams:Team[]=[];
  const homes=new Map<string,number>();
  function add({ids,evidence:notes}:Selection) {
    if (ids.length!==3||teamProblem(ids.map(id=>byId.get(id)!))) throw new Error("Tổ hợp đội 3v3 không hợp lệ.");
    const order=teams.length+1;
    const borrowed=ids.flatMap(id=>homes.has(id)?[{id,from:homes.get(id)!}]:[]);
    teams.push({ids,borrowed,evidence:notes,roleBased:notes.length===0});
    for (const id of ids) if (available.delete(id)) homes.set(id,order);
  }

  const cores=new Map<string,{ids:readonly string[];text:string;source:Ref}>();
  for (const preset of data.teams) for (const rule of teamSynergies(preset.ids).filter(rule=>rule.kind==="core")) {
    cores.set([...rule.ids].sort().join("/"),{ids:rule.ids,text:rule.effect,source:preset.source});
  }
  function scores(ids:string[],priority=ids,recipient?:string) {
    const edges=ids.flatMap((id,i)=>ids.slice(i+1).filter(other=>priority.includes(id)||priority.includes(other)).map(other=>options.get(pairKey(id,other))!));
    const rates=(key:keyof (typeof edges)[number])=>edges.reduce((sum,edge)=>sum+edge[key],0);
    const members=ids.map(id=>combat.get(id)!);
    const attacks=members.flatMap(member=>member.attacks);
    const differentRoles=Number(members.some((member,i)=>member.frontline&&members.some((other,j)=>i!==j&&other.utility)))+
      Number(members.some(member=>member.utility));
    const variety=Number(attacks.some(move=>move.target==="all"))+Number(attacks.some(move=>move.target==="single"))+
      new Set(attacks.flatMap(move=>move.kinds)).size;
    const strength=ids.reduce((sum,id)=>sum+(byId.get(id)!.bst??0),0);
    // For a reserved pair, an ally who can actually receive its scoped buffs
    // comes before generic protection or Nộ bonuses supplied by a filler.
    const received=recipient?ids.filter(id=>id!==recipient).reduce((n,id)=>
      n+(evidence.get(pairKey(id,recipient))??[]).filter(e=>e.kind==="typed"&&e.to===recipient).length,0):0;
    return [rates("named"),received,rates("typed"),rates("condition"),rates("support"),rates("cover"),differentRoles,variety,strength];
  }
  function notes(ids:string[], extra:TeamEvidence[]=[]) {
    return [...extra,...ids.flatMap((id,i)=>ids.slice(i+1).flatMap(other=>evidence.get(pairKey(id,other))??[]))];
  }

  const pending:{ids:string[];note?:TeamEvidence}[]=[];
  const reserved=new Set<string>();
  for (const core of cores.values()) {
    if (!core.ids.every(id=>available.has(id)&&!reserved.has(id))) continue;
    const ids=[...core.ids];
    const note:TeamEvidence={kind:"named",from:ids[0],to:ids[1],text:core.text,source:core.source};
    if (ids.length===3) add({ids,evidence:notes(ids,[note])});
    else {
      ids.forEach(id=>reserved.add(id));
      pending.push({ids,note});
    }
  }

  // Reserve each proven named pair before filling any spare third slot.
  const sources=[...evidence.entries()].filter(([,rows])=>rows.some(row=>row.kind==="named"))
    .sort(([a],[b])=>options.get(b)!.named-options.get(a)!.named||byIdOrder(a,b));
  for (const [key] of sources) {
    const ids=key.split("/");
    if ((pending.length+1)*3>available.size||!ids.every(id=>available.has(id)&&!reserved.has(id))) continue;
    ids.forEach(id=>reserved.add(id));
    pending.push({ids});
  }
  while (pending.length) {
    let best:{index:number;ids:string[];score:Score}|undefined;
    for (const [index,{ids}] of pending.entries()) for (const id of available) {
      if (reserved.has(id)) continue;
      const lineup=[...ids,id];
      if (teamProblem(lineup.map(key=>byId.get(key)!))) continue;
      const score=scores(lineup,[id],id);
      if (!best||outranks(score,best.score)) best={index,ids:lineup,score};
    }
    if (!best) throw new Error("Không tìm được chỗ trống hợp lệ khi giữ các cặp đã xác nhận.");
    const [pair]=pending.splice(best.index,1);
    pair.ids.forEach(id=>reserved.delete(id));
    add({ids:best.ids,evidence:notes(best.ids,pair.note?[pair.note]:[])});
  }

  function bestTeam(fixed:string[],pool:string[]) {
    let best:{ids:string[];score:Score}|undefined;
    function choose(ids:string[],start:number) {
      if (ids.length===3) {
        if (teamProblem(ids.map(id=>byId.get(id)!))) return;
        const score=scores(ids,fixed.length?fixed:ids);
        if (!best||outranks(score,best.score)) best={ids,score};
        return;
      }
      for (let i=start;i<=pool.length-(3-ids.length);i++) choose([...ids,pool[i]],i+1);
    }
    choose(fixed,0);
    if (!best) throw new Error("Roster chưa đủ dữ liệu để ghép một đội hợp lệ.");
    return best.ids;
  }
  while (available.size>=3) {
    const ids=bestTeam([], [...available]);
    add({ids,evidence:notes(ids)});
  }
  if (available.size) {
    const ids=bestTeam([...available],allIds.filter(id=>!available.has(id)));
    add({ids,evidence:notes(ids)});
  }
  const loans=teams.reduce((sum,team)=>sum+team.borrowed.length,0);
  if (homes.size!==profiles.length||loans!==Math.ceil(profiles.length/3)*3-profiles.length) {
    throw new Error("Không bảo đảm mỗi Pokémon có một đội chính với ít lượt mượn nhất.");
  }
  return {schema:1,official:false as const,catalogVersion:data.version,catalogSha256:data.sha256,rosterSize:profiles.length,
    unknownTypes:profiles.filter(p=>!p.types.length).length,loans,teams};
}
export type CatalogTeamPlan=ReturnType<typeof catalogTeamPlan>;
