import type { Profile, Ref, Skill } from "../../../apps/web/app/data";
import { fold } from "../../../apps/web/app/data.ts";
import { applyProfileConfirmation, profileConfirmationSource } from "../../../apps/web/app/profile-confirmations.ts";
import { plannerTyping } from "./catalog-team-types.ts";
import { catalogRosterKey, type CatalogRoster } from "./catalog-league-config.ts";
import { teamProblem } from "./engine.ts";
import { buildRosterModel } from "./roster-model.ts";
import { effectiveness } from "../../../apps/web/app/research/type-chart.ts";
import { teamSynergies } from "../../../apps/web/app/research/unified/team-synergy.ts";

export type TeamEvidence={
  kind:"named"|"typed"|"conditional"|"support";
  from:string; to:string; text:string; source:Ref; types?:string[];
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
typeByName.set("nham","Đá");
const elementalNames=[...typeByName.keys()].join("|");
const typeSeparator=String.raw`\s*(?:[/,]|\bva\b|\bhoac\b)\s*`;
const typeList=`((?:${elementalNames})(?:${typeSeparator}(?:${elementalNames}))*)`;
const typedRecipients=new RegExp(
  `(?:^|[^a-z])(?:(?:pet|pokemon) (?:he )?${typeList} (?:phe ta|dong minh|dong doi)|(?:dong minh|dong doi|pet phe ta|pokemon phe ta) (?:he )?${typeList})(?=\\W|$)`,
  "g",
);
const fieldRecipients=new RegExp(`^pet (?:he )?${typeList}(?=\\W|$)`,"g");
const benefit=/^\s*(?:khac |tru ban than )?(?:sau (?:khi )?(?:danh|\d+ lan hanh dong)(?: chac chan)? )?(?:\+\s*\d|(?:tang|mien|nhan|hoi|bay|phuc hoi|duoc|bao ve|giam st|giam sat thuong|phan debuff|hanh dong ngay|day luot|co the hanh dong)\b)/;

function matchingRecipients(text:string,pattern:RegExp) {
  return [...text.matchAll(pattern)].flatMap(match=>{
    const effect=text.slice(match.index+match[0].length).split(/[;,]/,1)[0];
    if (!benefit.test(effect)) return [];
    return (match[1]??match[2]).split(new RegExp(typeSeparator)).map(word=>typeByName.get(word)!);
  });
}

export function readTypeBuffTargets(clause:string) {
  return [...new Set(matchingRecipients(fold(clause),typedRecipients))];
}

const targetCondition=/(?:muc tieu|ke dich|dich|doi thu)(?: [a-z0-9]+){0,3} (?:dang|da bi|bi|co hieu ung)/;

function toolkit(skills:Skill[]) {
  const gives=new Map<string,Skill>(), exploits=new Map<string,Skill>(), typeSupport=new Map<Skill,Set<string>>();
  let guard:Skill|undefined,rage:Skill|undefined;
  for (const skill of skills) {
    let alliedField=false;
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
      const typed=readTypeBuffTargets(raw);
      // A field can declare its allied scope before listing the eligible pet types.
      if (alliedField&&!typed.length) {
        typed.push(...matchingRecipients(fold(raw).trim(),fieldRecipients));
      }
      if (fold(skill.metadata).includes("hoan canh")&&ally.test(clause)&&!clause.includes("phe dich")) alliedField=true;
      if (typed.length) {
        typeSupport.set(skill,new Set([...(typeSupport.get(skill)??[]),...typed]));
        continue;
      }
      if (!ally.test(clause)) continue;
      if (!guard&&protectAlly.test(clause)) guard=skill;
      if (!rage&&rageAlly.test(clause)) rage=skill;
    }
  }
  return {gives,exploits,typeSupport,guard,rage,usesRage:skills.some(skill=>skill.category==="rage")};
}

function linkEvidence(from:string,to:string,types:string[],source:ReturnType<typeof toolkit>,target:ReturnType<typeof toolkit>):TeamEvidence[] {
  const result:TeamEvidence[]=[];
  const add=(kind:TeamEvidence["kind"],text:string,skill:Skill)=>result.push({kind,from,to,text,source:skill.source});
  for (const [buff,eligible] of source.typeSupport) {
    const matches=types.filter(type=>eligible.has(type));
    if (matches.length) result.push({kind:"typed",from,to,text:`${buff.name} bổ trợ đồng minh hệ ${matches.join("/")}.`,
      source:buff.source,types:matches});
  }
  for (const [status,skill] of source.gives) {
    const follow=target.exploits.get(status);
    if (follow) add("conditional",`${skill.name} có thể tạo ${status} để ${follow.name} khai thác.`,skill);
  }
  if (source.rage&&target.usesRage) add("support",`${source.rage.name} có thể cấp Nộ cho đồng đội dùng Tuyệt kỹ.`,source.rage);
  if (source.guard&&target.usesRage) add("support",`${source.guard.name} có thể bảo vệ đồng đội để duy trì lượt đánh.`,source.guard);
  return result;
}

type Team={ids:string[]; borrowed:{id:string;from:number}[]; evidence:TeamEvidence[]; sharedTypes:string[]};
type Lineup={ids:string[];note?:TeamEvidence};
type Score=readonly number[];
function outranks(candidate:Score,previous:Score) {
  const i=candidate.findIndex((value,index)=>value!==previous[index]);
  return i>=0&&candidate[i]>previous[i];
}

export function catalogTeamPlan(data:CatalogRoster) {
  const profiles=data.profiles.filter(p=>!p.archiveOnly).map(applyProfileConfirmation).sort((a,b)=>byIdOrder(a.id,b.id));
  const byId=new Map(profiles.map(p=>[p.id,p]));
  const typing=new Map(profiles.map(p=>[p.id,plannerTyping(p)]));
  const skills=new Map(profiles.map(p=>[p.id,selectedSkills(p)]));
  const kits=new Map(profiles.map(p=>[p.id,toolkit(skills.get(p.id)!)]));
  const {model}=buildRosterModel(profiles);
  const durability=(p:Profile)=>(p.stats.hp??0)*((p.stats.def??0)+(p.stats.arm??0)+400);
  const bulk=profiles.map(durability).sort((a,b)=>a-b);
  const frontlineThreshold=bulk[Math.floor(bulk.length/2)];
  const combat=new Map(profiles.map(p=>{
    const attacks=model.attacks.get(p.id)??[];
    const kit=kits.get(p.id)!;
    return [p.id,{attacks,weaknesses:elements.filter(type=>effectiveness(type,typing.get(p.id)!.types)>1),
      frontline:durability(p)>=frontlineThreshold,utility:Boolean(kit.guard||kit.rage||kit.gives.size||kit.typeSupport.size)}] as const;
  }));
  const allIds=profiles.map(p=>p.id);
  const available=new Set(allIds);
  const evidence=new Map<string,TeamEvidence[]>();
  const options=new Map<string,{named:number;recipients:string[];shared:number;condition:number;support:number;cover:number}>();
  const names=namedReferences(profiles,skills);
  for (const record of names) {
    const key=pairKey(record.from,record.to);
    evidence.set(key,[...(evidence.get(key)??[]),record]);
  }
  for (let i=0;i<profiles.length;i++) for (const b of profiles.slice(i+1)) {
    const a=profiles[i],key=pairKey(a.id,b.id);
    const paired=evidence.get(key)??[];
    const aTypes=typing.get(a.id)!.types,bTypes=typing.get(b.id)!.types;
    const effects=[...linkEvidence(a.id,b.id,bTypes,kits.get(a.id)!,kits.get(b.id)!),
      ...linkEvidence(b.id,a.id,aTypes,kits.get(b.id)!,kits.get(a.id)!)];
    const combined=[...paired,...effects];
    evidence.set(key,combined);
    const ax=combat.get(a.id)!,bx=combat.get(b.id)!;
    const cover=ax.weaknesses.filter(type=>effectiveness(type,bTypes)<1).length+
      bx.weaknesses.filter(type=>effectiveness(type,aTypes)<1).length-
      ax.weaknesses.filter(type=>bx.weaknesses.includes(type)).length;
    const recipients=[...new Set(effects.filter(e=>e.kind==="typed").map(e=>e.to))];
    options.set(key,{named:paired.length,recipients,shared:Number(aTypes.some(type=>bTypes.includes(type))),
      condition:effects.filter(e=>e.kind==="conditional").length,
      support:effects.filter(e=>e.kind==="support").length,cover});
  }
  const lineups:Lineup[]=[];
  const locked=new Set<string>();
  const legal=(ids:string[])=>!teamProblem(ids.map(id=>byId.get(id)!));
  function add(ids:string[],note?:TeamEvidence) {
    if (ids.length!==3||!legal(ids)) throw new Error("Tổ hợp đội 3v3 không hợp lệ.");
    lineups.push({ids,note});
    ids.forEach(id=>available.delete(id));
  }

  const cores=new Map<string,{ids:readonly string[];text:string;source:Ref}>();
  for (const preset of data.teams) for (const rule of teamSynergies(preset.ids).filter(rule=>rule.kind==="core")) {
    cores.set([...rule.ids].sort().join("/"),{ids:rule.ids,text:rule.effect,source:preset.source});
  }
  function scores(ids:string[],priority=ids,includeCore=false) {
    const edges=ids.flatMap((id,i)=>ids.slice(i+1)
      .filter(other=>includeCore||priority.includes(id)||priority.includes(other)).map(other=>options.get(pairKey(id,other))!));
    const rates=(key:Exclude<keyof (typeof edges)[number],"recipients">)=>edges.reduce((sum,edge)=>sum+edge[key],0);
    const recipients=edges.flatMap(edge=>edge.recipients);
    const reached=new Set(recipients);
    const members=ids.map(id=>combat.get(id)!);
    const attacks=members.flatMap(member=>member.attacks);
    const differentRoles=Number(members.some((member,i)=>member.frontline&&members.some((other,j)=>i!==j&&other.utility)))+
      Number(members.some(member=>member.utility));
    const variety=Number(attacks.some(move=>move.target==="all"))+Number(attacks.some(move=>move.target==="single"))+
      new Set(attacks.flatMap(move=>move.kinds)).size;
    const strength=ids.reduce((sum,id)=>sum+(byId.get(id)!.bst??0),0);
    // Preserve the named core. A filler or unmatched Pokémon should receive
    // the scoped buff before any benefit it offers the other members counts.
    const received=priority.length<3?recipients.filter(id=>priority.includes(id)).length:0;
    const documented=[...reached].filter(id=>typing.get(id)!.basis==="catalog").length;
    return [rates("named"),received,reached.size,Number(reached.size>0),recipients.length,documented,rates("condition"),rates("shared"),
      rates("support"),rates("cover"),differentRoles,variety,strength];
  }

  const pending:{ids:string[];note?:TeamEvidence}[]=[];
  const reserved=new Set<string>();
  for (const core of cores.values()) {
    if (!core.ids.every(id=>available.has(id)&&!reserved.has(id))) continue;
    const ids=[...core.ids];
    const note:TeamEvidence={kind:"named",from:ids[0],to:ids[1],text:core.text,source:core.source};
    ids.forEach(id=>locked.add(id));
    if (ids.length===3) add(ids,note);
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
    ids.forEach(id=>locked.add(id));
    pending.push({ids});
  }
  while (pending.length) {
    let best:{index:number;ids:string[];score:Score}|undefined;
    for (const [index,{ids}] of pending.entries()) for (const id of available) {
      if (reserved.has(id)) continue;
      const lineup=[...ids,id];
      if (!legal(lineup)) continue;
      const score=scores(lineup,[id]);
      if (!best||outranks(score,best.score)) best={index,ids:lineup,score};
    }
    if (!best) throw new Error("Không tìm được chỗ trống hợp lệ khi giữ các cặp đã xác nhận.");
    const [pair]=pending.splice(best.index,1);
    pair.ids.forEach(id=>reserved.delete(id));
    add(best.ids,pair.note);
  }

  function bestTeam(fixed:string[],pool:string[]) {
    let best:{ids:string[];score:Score}|undefined;
    function choose(ids:string[],start:number) {
      if (ids.length===3) {
        if (!legal(ids)) return;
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
    add(bestTeam([], [...available]));
  }

  // Repair the greedy assignment across complete teams while preserving the
  // named cores. Each accepted swap improves the score across both teams.
  const lineupScore=(ids:string[])=>scores(ids,ids.filter(id=>!locked.has(id)),true);
  const quality:Score[]=lineups.map(row=>lineupScore(row.ids));
  for (;;) {
    let best:{a:number;b:number;first:string[];second:string[];firstScore:Score;secondScore:Score;gain:Score}|undefined;
    for (let a=0;a<lineups.length;a++) for (let b=a+1;b<lineups.length;b++) {
      const left=lineups[a].ids,right=lineups[b].ids;
      for (const from of left.filter(id=>!locked.has(id))) for (const to of right.filter(id=>!locked.has(id))) {
        const first=left.map(id=>id===from?to:id),second=right.map(id=>id===to?from:id);
        if (!legal(first)||!legal(second)) continue;
        const firstScore=lineupScore(first),secondScore=lineupScore(second);
        const gain=firstScore.map((value,i)=>value+secondScore[i]-quality[a][i]-quality[b][i]);
        if (outranks(gain,best?.gain??gain.map(()=>0))) best={a,b,first,second,firstScore,secondScore,gain};
      }
    }
    if (!best) break;
    lineups[best.a].ids=best.first;
    lineups[best.b].ids=best.second;
    quality[best.a]=best.firstScore;
    quality[best.b]=best.secondScore;
  }

  if (available.size) {
    add(bestTeam([...available],allIds.filter(id=>!available.has(id))));
  }
  const homes=new Map<string,number>();
  const teams:Team[]=lineups.map(({ids,note},index)=>{
    const borrowed=ids.flatMap(id=>homes.has(id)?[{id,from:homes.get(id)!}]:[]);
    for (const id of ids) if (!homes.has(id)) homes.set(id,index+1);
    const sharedTypes=elements.filter(type=>ids.filter(id=>typing.get(id)!.types.includes(type)).length>=2);
    const links=ids.flatMap((id,i)=>ids.slice(i+1).flatMap(other=>evidence.get(pairKey(id,other))??[]));
    return {ids,borrowed,evidence:note?[note,...links]:links,sharedTypes};
  });
  const loans=teams.reduce((sum,team)=>sum+team.borrowed.length,0);
  if (homes.size!==profiles.length||loans!==Math.ceil(profiles.length/3)*3-profiles.length) {
    throw new Error("Không bảo đảm mỗi Pokémon có một đội chính với ít lượt mượn nhất.");
  }
  return {schema:2,official:false as const,catalogVersion:data.version,catalogSha256:data.sha256,
    profileConfirmationVersion:profileConfirmationSource.version,rosterKey:catalogRosterKey(data),rosterSize:profiles.length,
    typing:Object.fromEntries(typing),unknownTypes:[...typing.values()].filter(value=>value.basis==="unknown").length,loans,teams};
}
export type CatalogTeamPlan=ReturnType<typeof catalogTeamPlan>;
