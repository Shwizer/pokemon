import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { applyProfileConfirmation } from "../apps/web/app/profile-confirmations.ts";
import { runCatalogLeague } from "../apps/web/app/research/catalog-league.ts";

const {values}=parseArgs({options:{check:{type:"boolean"}}});
const catalog=JSON.parse(readFileSync(new URL("../apps/web/public/catalog/2.0.json",import.meta.url)));
const report=runCatalogLeague(catalog);
const output=new URL("../reports/archive/catalog/catalog-league-v1.json",import.meta.url);
const content=JSON.stringify(report)+"\n";
if (values.check) {
  if (readFileSync(output,"utf8")!==content) throw new Error("Bảng điểm toàn Pokédex khác kết quả hiện tại.");
} else writeFileSync(output,content);
console.log(`${report.standings.length} đội · ${report.pairs} cặp · ${report.games} trận`);
const names=new Map(catalog.profiles.map(applyProfileConfirmation).map(profile=>[profile.id,profile.name]));
console.table(report.standings.slice(0,5).map(row=>({
  rank:row.rank, members:row.ids.map(id=>names.get(id)).join(" / "), points:row.points,
})));
