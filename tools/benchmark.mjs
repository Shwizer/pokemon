import {parseArgs} from "node:util";
import data from "../apps/web/public/catalog/1.9.json" with {type:"json"};
import {assumptions, ENGINE_VERSION, simulate, validateTeams} from "../apps/web/app/research/engine.ts";

const {values} = parseArgs({options:{
  count:{type:"string",default:"100"}, seed:{type:"string",default:"1000"},
  scales:{type:"string",default:".4,.6,.9"},
  strategies:{type:"string",default:"balanced"},
}});
const count=Number(values.count), seed=Number(values.seed);
const scales=values.scales.split(",").map(Number), strategies=values.strategies.split(",");
if (!Number.isInteger(count) || count<1 || count>10000 || !Number.isInteger(seed) || seed<0 || seed>2**32-1 ||
    scales.some(s=>![.2,.4,.6,.9].includes(s)) || strategies.some(s=>!["balanced","focus","defensive"].includes(s))) {
  throw new Error("Dùng --count 1–10000, --seed 0–4294967295, --scales .4,.6,.9 và --strategies balanced,focus,defensive.");
}
const presets={
  Paldea:["miraidon","koraidon","archaludon"],
  Unova:["black-kyurem","white-kyurem","unova-kyurem"],
  Necrozma:["mega-necrozma","necrozma-sun","necrozma-moon"],
};
const byId=new Map(data.profiles.map(p=>[p.id,p]));
const teams=Object.entries(presets).map(([name,ids])=>[name,ids.map(id=>byId.get(id))]);
const started=performance.now();
const scenarios=scales.flatMap(scale=>strategies.map(strategy=>{
  const matches=[];
  for (let i=0;i<teams.length-1;i++) {
    for (let j=i+1;j<teams.length;j++) {
      const [a, teamA]=teams[i], [b, teamB]=teams[j];
      validateTeams(teamA,teamB,"research");
      const match={a,b,aWins:0,bWins:0,draws:0,meanActions:0};
      for (let offset=0;offset<count;offset++) {
        const reverse=offset%2===1;
        const [left,right]=reverse?[teamB,teamA]:[teamA,teamB];
        const result=simulate(left,right,{scale,strategy},seed+offset,false);
        match.meanActions+=result.actions/count;
        if (result.winner==="draw") match.draws++;
        else if ((result.winner==="right")===reverse) match.aWins++;
        else match.bWins++;
      }
      matches.push(match);
    }
  }
  return {scale,strategy,matches};
}));
console.log(JSON.stringify({teams:presets,engineVersion:ENGINE_VERSION,seed,countPerPair:count,assumptions,scenarios,
  sourceVersion:data.version,sourceSha256:data.sha256,seconds:(performance.now()-started)/1000},null,2));
