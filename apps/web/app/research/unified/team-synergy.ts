import { teamIds } from "./opening.ts";
import type { Profile } from "../../data";

const links = [
  {ids:teamIds.paldea,kind:"core",rules:"P4–P5",effect:"Dragon Royale của Miraidon và Koraidon; Archaludon tăng HP và CRIT cho đồng minh Rồng, Alloy mạnh hơn khi đủ bộ ba."},
  {ids:teamIds.unova,kind:"core",rules:"U1–U3",effect:"Black và White kích Overclocking; Unova nhận HP, công và Speed từ hai dạng."},
  {ids:teamIds.galar,kind:"core",rules:"GA1–GA3, GA6, GA8",effect:"Hai Vua bổ trợ nhau; Eternatus kế thừa nội tại và các lớp Guardian Press đủ điều kiện."},
  {ids:teamIds.necrozma,kind:"core",rules:"N2–N6, N9, N14–N15",effect:"Mega nhận hai nguồn Prism Armor và các Pro của Nhật/Nguyệt. Hai Photon Geyser nối tầng và có thể khóa Nộ; Dusk/Dawn xét cả hai dạng."},
  {ids:["zygarde","zygarde-flare"],kind:"core",rules:"Z1–Z3",effect:"Flare kế thừa nội tại Zygarde; cả đội hưởng Power Construct, khiên và buff Bind."},
  {ids:teamIds.zygarde,kind:"support",rules:"P5, Z1–Z3, Hồ sơ v1.9 §22",effect:"Archaludon tăng HP và CRIT cho hai đồng minh Rồng, bổ sung lớp hỗ trợ cho cặp Zygarde."},
  {ids:["arceus","source-25-24"],kind:"support",rules:"AR8–AR11",effect:"Mesprit có thể trả HP cho Arceus dùng Nộ khi thiếu Nộ. Nội tại này cũng hỗ trợ đồng minh khác."},
  {ids:["miraidon","koraidon"],unless:teamIds.paldea,kind:"partial",rules:"P4–P5",effect:"Miraidon và Koraidon kích Dragon Royale. Bộ ba với Archaludon còn mở mức Alloy cao hơn."},
  {ids:["necrozma-sun","necrozma-moon"],unless:teamIds.necrozma,kind:"partial",rules:"N4–N6, N9, N14",effect:"Nhật và Nguyệt nối tầng Photon Geyser và cùng thỏa điều kiện Dusk/Dawn."},
  {ids:["black-kyurem","white-kyurem"],unless:teamIds.unova,kind:"partial",rules:"U1",effect:"Black và White kích Overclocking cho nhau."},
  {ids:["zacian","zamazenta"],unless:teamIds.galar,kind:"partial",rules:"GA2–GA3",effect:"Zacian và Zamazenta hỗ trợ lẫn nhau qua các hiệu ứng của hai Vua."},
] as const;

type Row={ids:readonly string[];points:number};
type Link=typeof links[number];
type Choice<T extends Row>={team:T;mask:number;borrow?:string;links:Link[];cores:number;supports:number;points:number};
type Outcome<T extends Row>={choice:Choice<T>;cores:number;supports:number;points:number};

export function teamSynergies(ids:readonly string[]) {
  return links.filter(link=>link.ids.every(id=>ids.includes(id))&&
    !("unless" in link&&link.unless.every(id=>ids.includes(id))));
}

export function typedAssists(profiles:readonly Pick<Profile,"id"|"name"|"types">[]) {
  const assists=[];
  for (const [source,rule,effect] of [
    ["archaludon","P5","Firm và Alloy hỗ trợ đồng minh hệ Rồng"],
    ["mega-necrozma","N10","Neuroforce hỗ trợ đồng minh hệ Rồng"],
  ] as const) {
    if (!profiles.some(profile=>profile.id===source)) continue;
    const recipients=profiles.filter(profile=>profile.id!==source&&profile.types.includes("Rồng"));
    if (recipients.length) assists.push({rule,effect:`${effect}: ${recipients.map(p=>p.name).join(", ")}.`,count:recipients.length});
  }
  return assists;
}

/**
 * Cover the roster exactly once, with a single extra slot for a loan if needed.
 * For a loaned lineup its borrowed member is represented by that extra slot,
 * so the same Pokémon still has exactly one home team.
 */
export function assignSynergyTeams<T extends Row>(ranked:readonly T[]) {
  const ids=[...new Set(ranked.flatMap(row=>row.ids))];
  const remainder=ids.length%3;
  if (!ids.length||ids.length>18||remainder===1) return;
  const bits=new Map(ids.map((id,i)=>[id,1<<i]));
  const loanSlot=remainder===2?1<<ids.length:0;
  const fullMask=(1<<ids.length)-1+loanSlot;
  const byFirstSlot:Choice<T>[][]=Array.from({length:fullMask.toString(2).length},()=>[]);
  function add(choice:Choice<T>) {
    for (let mask=choice.mask;mask;mask&=mask-1) {
      const index=31-Math.clz32(mask&-mask);
      byFirstSlot[index].push(choice);
    }
  }
  for (const team of ranked) {
    if (team.ids.length!==3||new Set(team.ids).size!==3) continue;
    const mask=team.ids.reduce((value,id)=>value|bits.get(id)!,0);
    const matched=teamSynergies(team.ids);
    const cores=matched.filter(link=>link.kind==="core").length;
    const supports=matched.filter(link=>link.kind==="support").length;
    const entry={team,mask,links:matched,cores,supports,points:team.points};
    add(entry);
    if (loanSlot) for (const borrow of team.ids) {
      add({...entry,mask:mask^bits.get(borrow)!^loanSlot,borrow});
    }
  }
  const memo=new Map<number,Outcome<T>|null>();
  function solve(mask:number):Outcome<T>|null {
    if (memo.has(mask)) return memo.get(mask)!;
    const first=31-Math.clz32(mask&-mask);
    let best:Outcome<T>|null=null;
    for (const choice of byFirstSlot[first]) {
      if ((choice.mask&mask)!==choice.mask) continue;
      const rest=mask^choice.mask;
      const next=rest?solve(rest):null;
      if (rest&&!next) continue;
      const cores=choice.cores+(next?.cores??0);
      const supports=choice.supports+(next?.supports??0);
      const points=choice.points+(next?.points??0);
      if (!best||cores>best.cores||cores===best.cores&&
          (supports>best.supports||supports===best.supports&&points>best.points)) best={choice,cores,supports,points};
    }
    memo.set(mask,best);
    return best;
  }
  if (!solve(fullMask)) return;
  const choices:Choice<T>[]=[];
  for (let mask=fullMask;mask;) {
    const {choice}=memo.get(mask)!;
    choices.push(choice);
    mask^=choice.mask;
  }
  choices.sort((a,b)=>Number(Boolean(a.borrow))-Number(Boolean(b.borrow))||b.points-a.points);
  return choices.map(({team,borrow,links},index)=>({
    team,order:index+1,links,
    borrowed:borrow?[{id:borrow,from:choices.findIndex(choice=>!choice.borrow&&choice.team.ids.includes(borrow))+1}]:[],
  }));
}
