import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { anchorIds, measureTeam, pairedDelta, lineup, teamKey } from "../apps/web/app/research/unified/team-search.ts";
import { teamIds } from "../apps/web/app/research/unified/opening.ts";

const {values}=parseArgs({options:{check:{type:"boolean"}}});
const catalog=JSON.parse(readFileSync(new URL("../apps/web/public/catalog/2.0.json",import.meta.url)));
const league=JSON.parse(readFileSync(new URL("../reports/archive/catalog/round-robin-v41.json",import.meta.url)));
const byId=new Map(catalog.profiles.map(p=>[p.id,p]));
const byTeam=new Map(league.standings.map(team=>[teamKey(team.ids),team]));
const opponents=anchorIds.map(id=>lineup(teamIds[id]).map(key=>byId.get(key)));
const profile="reference-v41";
const policies=[["tactical","tactical"],["contextual","aggressive"],["random","tactical"]];
const seeds=Array.from({length:64},(_,i)=>256+i);
const comparisons=[
  {id:"paldea",core:teamIds.paldea.slice(0,2),alternatives:["archaludon","mega-necrozma","source-25-24"]},
  {id:"necrozma",core:["necrozma-sun","necrozma-moon"],alternatives:["mega-necrozma","arceus","archaludon"]},
].map(({id,core,alternatives})=>{
  const trials=alternatives.map(alternative=>{
    const ids=[...core,alternative];
    const {wins,draws,rate,blocks}=measureTeam(ids.map(key=>byId.get(key)),opponents,profile,policies,seeds);
    return {id:alternative,ids,leaguePoints:byTeam.get(teamKey(ids)).points,wins,draws,rate,blocks};
  });
  return {id,core,rows:trials.map(({blocks,...row})=>({...row,pairedDelta:pairedDelta(trials[0].blocks,blocks)}))};
});
const report={schema:1,profile,policies,opponents:anchorIds,seeds,gamesPerLineup:seeds.length*policies.length*opponents.length*2,comparisons};
const text=JSON.stringify(report)+"\n";
const output=new URL("../reports/archive/catalog/team-synergy-audit-v41.json",import.meta.url);
if (values.check) {
  if (readFileSync(output,"utf8")!==text) throw new Error("Kết quả đối chứng hiệp đồng khác snapshot.");
} else writeFileSync(output,text);
console.table(comparisons.flatMap(group=>group.rows.map(row=>({group:group.id,slot:row.id,league:row.leaguePoints,wins:row.wins,
  delta:row.pairedDelta.estimate,low:row.pairedDelta.confidence[0],high:row.pairedDelta.confidence[1]}))));
