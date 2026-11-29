import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { applyProfileConfirmation } from "../apps/web/app/profile-confirmations.ts";
import { catalogTeamPlan } from "../apps/web/app/research/catalog-teams.ts";

const {values}=parseArgs({options:{check:{type:"boolean"}}});
const catalog=JSON.parse(readFileSync(new URL("../apps/web/public/catalog/2.0.json",import.meta.url)));
const plan=catalogTeamPlan(catalog);
const output=new URL("../reports/archive/catalog/catalog-teams-v41.json",import.meta.url);
const content=JSON.stringify(plan)+"\n";
if (values.check) {
  if (readFileSync(output,"utf8")!==content) throw new Error("Danh sách phân đội khác kết quả hiện tại.");
} else writeFileSync(output,content);
const names=new Map(catalog.profiles.map(applyProfileConfirmation).map(p=>[p.id,p.name]));
console.log(`${plan.rosterSize} Pokémon · ${plan.teams.length} đội · ${plan.loans} lượt mượn`);
console.table(plan.teams.map((team,i)=>({team:i+1,members:team.ids.map(id=>names.get(id)).join(" / "),
  evidence:team.evidence.length,borrowed:team.borrowed.map(x=>names.get(x.id)).join(", ")})));
