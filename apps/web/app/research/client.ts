import type { Catalog, RunRequest, RunResult } from "../data";
import { diagnosticTeams } from "./unified/batch";
import { eligibility } from "./unified/live-model";
import type { ResearchTask } from "./worker";

type Signal = {kind:"done";value:RunResult}|{kind:"error";message:string}|{kind:"progress";completed:number};

export function prepareRun(data:Catalog, request:RunRequest) {
  const teams=diagnosticTeams(data.profiles,request);
  const profiles=teams.flat();
  if (profiles.some(profile=>eligibility(profile))) throw new Error("Có Pokémon chưa đủ điều kiện mô phỏng.");
  return {request,version:data.version,profiles} satisfies ResearchTask;
}

export function simulateInBrowser(task:ResearchTask, progress:(completed:number)=>void) {
  const worker=new Worker(new URL("./worker.ts",import.meta.url));
  let cancel=()=>{};
  const result=new Promise<RunResult>((resolve,reject)=>{
    const finish=(action:()=>void)=>{worker.terminate();action();};
    cancel=()=>finish(()=>reject(new DOMException("Đã hủy","AbortError")));
    worker.onerror=()=>finish(()=>reject(new Error("Không thể chạy mô hình trong trình duyệt.")));
    worker.onmessage=({data}:MessageEvent<Signal>)=>{
      if (data.kind==="progress") progress(data.completed);
      else if (data.kind==="error") finish(()=>reject(new Error(data.message)));
      else finish(()=>resolve(data.value));
    };
    worker.postMessage(task);
  });
  return {result,cancel};
}
export { LIVE_ENGINE as ENGINE_VERSION } from "./unified/live-model";
