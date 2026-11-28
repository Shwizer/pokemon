import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { allTeamLeague, defaultLeague } from "../apps/web/app/research/unified/round-robin.ts";

const {values}=parseArgs({options:{check:{type:"boolean"},profile:{type:"string"},policy:{type:"string"},seed:{type:"string"},out:{type:"string"}}});
const customized=values.profile!==undefined||values.policy!==undefined||values.seed!==undefined;
if (customized&&!values.out) throw new Error("Dùng --out khi đổi hồ sơ, AI hoặc seed để giữ bảng mặc định.");
const catalog=readFileSync(new URL("../apps/web/public/catalog/2.0.json",import.meta.url));
const settings={profile:values.profile??defaultLeague.profile,policy:values.policy??defaultLeague.policy,
  seed:values.seed===undefined?defaultLeague.seed:Number(values.seed)};
let last=0;
const report=allTeamLeague(JSON.parse(catalog).profiles,settings,(games,total)=>{
  const percent=Math.floor(100*games/total);
  if (percent>=last+10||percent===100) {
    console.error(`${percent}% · ${games}/${total} trận`);
    last=percent;
  }
});
const output=values.out??new URL("../apps/web/public/catalog/round-robin-v41.json",import.meta.url);
const text=JSON.stringify({...report,catalogSha256:createHash("sha256").update(catalog).digest("hex")})+"\n";
if (values.check) {
  if (readFileSync(output,"utf8")!==text) throw new Error("Kết quả vòng tròn khác snapshot.");
} else writeFileSync(output,text);
console.log(JSON.stringify({teams:report.standings.length,pairs:report.pairs,games:report.games,timeouts:report.timeouts,leading:report.standings[0]}));
