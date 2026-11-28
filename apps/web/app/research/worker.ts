import type { Profile, RunRequest } from "../data";
import { runCatalogLeague } from "./catalog-league";
import type { CatalogRoster } from "./catalog-league-config";
import { catalogTeamPlan } from "./catalog-teams";
import { runUnifiedBatch } from "./unified/batch";
import { searchTeams, type SearchRequest } from "./unified/team-search";
import { requireDiagnostic } from "./unified/gate";

export type ResearchTask = {kind:"catalog-plan"|"catalog-league"; catalog:CatalogRoster} | ({profiles: Profile[]; version: string} & (
  {kind:"simulate"; request:RunRequest} |
  {kind:"team-research"; request:SearchRequest} |
  {kind:"optimize"; opponents:string[]; locked:string[]; seed:number; scale:number}
));
self.onmessage = ({data}: MessageEvent<ResearchTask>) => {
  try {
    if (data.kind === "optimize") {requireDiagnostic(false);return;}
    const progress=(completed:number)=>self.postMessage({kind:"progress",completed});
    let value;
    switch (data.kind) {
      case "catalog-plan": value=catalogTeamPlan(data.catalog);break;
      case "catalog-league": value=runCatalogLeague(data.catalog,progress);break;
      case "team-research": value=searchTeams(data.profiles,data.request,progress);break;
      case "simulate": value=runUnifiedBatch(data.profiles,data.version,data.request,progress);break;
    }
    self.postMessage({kind:"done", value});
  } catch (error) {
    self.postMessage({kind:"error", message:error instanceof Error ? error.message : "Lỗi mô phỏng."});
  }
};
