import {teamProblem} from "../apps/web/app/research/engine.ts";
import {effectiveness} from "../apps/web/app/research/type-chart.ts";

const synergyPairs = [
  ["zygarde-flare","zygarde"],
  ["source-25-42","source-25-43"], // Eon Red / Eon Blue
  ["source-25-44","source-25-50"], // Shadow Shield / Full Metal Body
  ["source-25-45","source-25-56"], // Mirage Overlord
];
const elements = ["Lửa","Nước","Điện","Cỏ","Băng","Đánh","Độc","Đất","Bay","Siêu","Sâu","Đá","Hồn","Rồng","Ác","Thép","Yêu"];

export function createLineups(profiles, presets, attacks) {
  const byId = new Map(profiles.map(p=>[p.id,p]));
  const available = new Set([...profiles].sort((a,b)=>b.bst-a.bst || a.id.localeCompare(b.id,"en")).map(p=>p.id));
  const teamCount = Math.ceil(profiles.length/3);
  const targetBst = 3*profiles.reduce((sum,p)=>sum+p.bst,0)/profiles.length;
  const stats = new Map(profiles.map(p=>[p.id, {
    weak:elements.filter(element=>effectiveness(element,p.types)>1),
    protection:p.stats.hp*(200+(p.stats.def+p.stats.arm)/2),
    role:attacks.get(p.id).map(move=>({kind:move.kinds, aoe:move.target==="all"})),
  }]));
  const teams=[];
  function add(ids, name, id, reused=[]) {
    const members = ids.map(key=>byId.get(key));
    if (ids.length!==3 || members.some(p=>!p) || teamProblem(members)) throw new Error("Tổ hợp đội 3v3 không hợp lệ.");
    teams.push({id:id??`roster-${teams.length+1}`,name:name??members.map(p=>p.name).join(" / "),ids,reused});
    ids.forEach(key=>available.delete(key));
  }

  // Preserve source presets as a group only when all three members are still free.
  for (const preset of presets) {
    if (preset.ids.length===3 && preset.ids.every(id=>available.has(id))) add(preset.ids,preset.name,preset.id);
  }
  function score(ids) {
    const members=ids.map(id=>byId.get(id));
    const roles=ids.flatMap(id=>stats.get(id).role);
    const offense=new Set(roles.flatMap(move=>move.kind));
    const overlapWeakness=elements.filter(type=>ids.filter(id=>stats.get(id).weak.includes(type)).length>=2).length;
    const sameElement=members.reduce((sum,a,i)=>sum+members.slice(i+1).filter(b=>a.types.some(type=>b.types.includes(type))).length,0);
    const totalBst=members.reduce((sum,p)=>sum+p.bst,0);
    const protection=Math.max(...ids.map(id=>stats.get(id).protection));
    return 15*offense.size + (roles.some(move=>move.aoe)?18:0) + (roles.some(move=>!move.aoe)?8:0)
      + 12*sameElement - 10*overlapWeakness + protection/10000 - Math.abs(totalBst-targetBst)/12;
  }
  function complete(seed, pool) {
    let best, high=-Infinity;
    function choose(ids, start) {
      if (ids.length===3) {
        if (teamProblem(ids.map(id=>byId.get(id)))) return;
        const value=score(ids);
        if (value>high) {high=value;best=ids;}
        return;
      }
      for (let j=start;j<pool.length;j++) {
        if (!ids.includes(pool[j])) choose([...ids,pool[j]],j+1);
      }
    }
    choose(seed,0);
    return best;
  }
  for (const pair of synergyPairs) {
    if (!pair.every(id=>available.has(id))) continue;
    const trio=complete(pair,[...available]);
    if (trio) add(trio, pair[0]==="zygarde-flare"?"Song Thần Zygarde":undefined,
      pair[0]==="zygarde-flare"?"zygarde":undefined);
  }
  while (available.size>=3) {
    const [anchor,...pool]=available;
    const trio=complete([anchor],pool);
    if (!trio) throw new Error("Không tìm được bộ ba hợp lệ trong tập Pokémon chưa có đội.");
    add(trio);
  }
  if (available.size) {
    const remaining=[...available];
    const assigned=profiles.map(p=>p.id).filter(id=>!available.has(id));
    const trio=complete(remaining,assigned);
    if (!trio) throw new Error("Không tìm được thành viên hợp lệ để lấp đội cuối.");
    add(trio,undefined,undefined,trio.filter(id=>!remaining.includes(id)));
  }

  const all = teams.flatMap(team=>team.ids);
  if (teams.length!==teamCount || available.size || new Set(all).size!==profiles.length ||
      teams.reduce((n,team)=>n+team.reused.length,0)!==teamCount*3-profiles.length) {
    throw new Error("Phân đội chưa đạt số lượt lặp tối thiểu.");
  }
  return teams;
}
