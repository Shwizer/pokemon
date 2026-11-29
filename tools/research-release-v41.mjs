import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { buildReleaseStudy } from "../apps/web/app/research/unified/release-study.ts";

const {values}=parseArgs({options:{check:{type:"boolean"}}});
const catalog=readFileSync(new URL("../apps/web/public/catalog/2.0.json",import.meta.url));
const started=performance.now();
const report=buildReleaseStudy(JSON.parse(catalog).profiles,undefined,console.error);
const body=JSON.stringify({...report,catalogSha256:createHash("sha256").update(catalog).digest("hex")})+"\n";
const output=new URL("../reports/archive/catalog/research-ranking-v41.json",import.meta.url);
if (values.check) {
  if (readFileSync(output,"utf8")!==body) throw new Error("Research ranking differs from snapshot.");
} else writeFileSync(output,body);
console.log(JSON.stringify({games:report.games,mixed:report.mixedGames,fixed:report.fixedGames,
  timeout:report.timeout,legal:report.legalTeams,screen:report.screen.count,
  confirmation:report.confirmation.count,substitutions:report.controlled.length,synergies:report.synergy.length}));
console.error(`Thời gian ${((performance.now()-started)/1000).toFixed(1)} giây · RSS đỉnh ${(process.resourceUsage().maxRSS/1024).toFixed(1)} MiB`);
