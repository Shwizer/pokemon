import type { Catalog, Optimization, RunRequest, RunResult } from "../data";
import { diagnosticTeams } from "./unified/batch";

import { supportedRoster, type SearchResult, type SearchRequest } from "./unified/team-search";
import type { ResearchTask } from "./worker";
import type { CatalogLeague } from "./catalog-league";
import type { CatalogTeamPlan } from "./catalog-teams";

type Signal<T> = {kind:"done"; value:T} | {kind:"error"; message:string} | {kind:"progress"; completed:number};

function submit<T>(task:ResearchTask, progress?:(completed:number)=>void) {
  const worker = new Worker(new URL("./worker.ts", import.meta.url));
  let cancel: () => void = () => {};
  const result = new Promise<T>((resolve,reject) => {
    const finish = (action:()=>void) => {worker.terminate();action();};
    cancel = () => finish(()=>reject(new DOMException("Đã hủy","AbortError")));
    worker.onerror = () => finish(()=>reject(new Error("Không thể chạy mô hình trong trình duyệt.")));
    worker.onmessage = ({data}: MessageEvent<Signal<T>>) => {
      if (data.kind === "progress") progress?.(data.completed);
      else if (data.kind === "error") finish(()=>reject(new Error(data.message)));
      else finish(()=>resolve(data.value));
    };
    worker.postMessage(task);
  });
  return {result, cancel};
}
export function prepareRun(data:Catalog, request:RunRequest) {
  const byId = new Map(data.profiles.map(p=>[p.id,p]));
  const lookup = (ids:string[]) => ids.map(id => {
    const profile = byId.get(id);
    if (!profile) throw new Error("Chọn đủ Pokémon cho cả hai đội.");
    return profile;
  });
  const left=lookup(request.left), right=lookup(request.right);
  diagnosticTeams([...left,...right],request);
  return {kind:"simulate", request, version:data.version, profiles:[...left,...right]} satisfies ResearchTask;
}
export function simulateInBrowser(task:ResearchTask, progress:(completed:number)=>void) {
  return submit<RunResult>(task,progress);
}
export function optimizeInBrowser(data:Catalog, input:{opponents:string[];locked:string[];seed:number;scale:number}) {
  return submit<Optimization>({kind:"optimize",version:data.version,profiles:data.profiles.filter(p=>p.id in data.engine.profiles),...input});
}
export function researchTeamsInBrowser(data:Catalog, request:SearchRequest, progress:(completed:number)=>void) {
  return submit<SearchResult>({kind:"team-research",request,profiles:supportedRoster(data.profiles),version:data.version},progress);
}
export function planCatalogInBrowser({profiles,teams,documents,version,sha256}:Catalog) {
  return submit<CatalogTeamPlan>({kind:"catalog-plan",catalog:{profiles,teams,documents,version,sha256}});
}
export function rankCatalogInBrowser({profiles,teams,documents,version,sha256}:Catalog, progress:(completed:number)=>void) {
  return submit<CatalogLeague>({kind:"catalog-league",catalog:{profiles,teams,documents,version,sha256}},progress);
}
export { RESEARCH_RELEASE as ENGINE_VERSION } from "./unified/profiles";
