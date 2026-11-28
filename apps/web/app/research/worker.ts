import type { Profile, RunRequest } from "../data";
import { runUnifiedBatch } from "./unified/batch";
import { searchTeams, type SearchRequest } from "./unified/team-search";
import { requireDiagnostic } from "./unified/gate";

export type ResearchTask = {profiles: Profile[]; version: string} & (
  {kind:"simulate"; request:RunRequest} |
  {kind:"team-research"; request:SearchRequest} |
  {kind:"optimize"; opponents:string[]; locked:string[]; seed:number; scale:number}
);
self.onmessage = ({data}: MessageEvent<ResearchTask>) => {
  try {
    if (data.kind === "optimize") {requireDiagnostic(false);return;}
    const progress=(completed:number)=>self.postMessage({kind:"progress",completed});
    const value=data.kind==="team-research"
      ?searchTeams(data.profiles,data.request,progress)
      :runUnifiedBatch(data.profiles,data.version,data.request,progress);
    self.postMessage({kind:"done", value});
  } catch (error) {
    self.postMessage({kind:"error", message:error instanceof Error ? error.message : "Lỗi mô phỏng."});
  }
};
