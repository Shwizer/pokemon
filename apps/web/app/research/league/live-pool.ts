import type { Profile } from "../../data";
import { commitLiveBatch } from "../../storage";
import { scheduleLeague, type LiveCheckpoint } from "./live-bench";
import type { LiveTeam, TournamentMode } from "./live-model";
import type { LiveWorkerInput, LiveWorkerOutput } from "./live-worker";

export const MAX_WORKERS=8;
export function suggestedWorkers() {
  return typeof navigator==="undefined"?1:Math.min(4,Math.max(1,(navigator.hardwareConcurrency||1)-1));
}
function startWorker() {return new Worker(new URL("./live-worker.ts",import.meta.url));}
function send(worker:Worker,input:LiveWorkerInput) {worker.postMessage(input);}
class WorkerUnavailable extends Error {}

export function optimizeInWorker(teams:LiveTeam[],roster:Profile[],mode:TournamentMode="dex") {
  const worker=startWorker();
  let stop=()=>{};
  const result=new Promise<Extract<LiveWorkerOutput,{kind:"optimized"}>["result"]>((resolve,reject)=>{
    function fail(error:Error) {worker.terminate();reject(error);}
    stop=()=>fail(new DOMException("Đã hủy tối ưu.","AbortError"));
    worker.onerror=()=>fail(new Error("Không mở được worker tối ưu."));
    worker.onmessage=({data}:MessageEvent<LiveWorkerOutput>)=>{
      if (data.kind==="error") fail(new Error(data.message));
      else if (data.kind==="optimized") {worker.terminate();resolve(data.result);}
    };
    send(worker,{kind:"optimize",teams,roster,mode});
  });
  return {result,stop};
}

export function startLeaguePool(
  start:LiveCheckpoint, roster:Profile[], workers:number,
  observe:(checkpoint:LiveCheckpoint,actualWorkers:number)=>void,
) {
  if (!Number.isInteger(workers)||workers<1||workers>MAX_WORKERS) throw new Error("Số worker không hợp lệ.");
  const schedule=scheduleLeague(start.teams.length,start.options);
  let current=start;
  let stopped=false;
  let stopPhase:()=>void=()=>{};
  const started=performance.now();

  function phase(count:number) {
    return new Promise<LiveCheckpoint>((resolve,reject)=>{
      let cursor=0,active=0,closed=false,lastUpdate=0;
      let commits=Promise.resolve();
      const pool:Worker[]=[];
      let initDeadline:ReturnType<typeof setTimeout>|undefined;
      let ready=0;
      function finish(error?:Error) {
        if (closed) return;
        closed=true;
        clearTimeout(initDeadline);
        for (const worker of pool) worker.terminate();
        void commits.then(()=>{
          if (error) reject(error);
          else resolve(current);
        },reject);
      }
      function dispatch(worker:Worker) {
        if (closed) return;
        while (cursor<schedule.batches&&current.done[cursor]) cursor++;
        if (cursor>=schedule.batches) {
          if (!active) finish();
          return;
        }
        active++;
        send(worker,{kind:"batch",index:cursor++});
      }
      stopPhase=()=>finish();
      if (stopped||current.completed===schedule.games) {finish();return;}
      observe(current,count);
      initDeadline=setTimeout(()=>finish(new WorkerUnavailable("Worker không phản hồi.")),15000);
      try {
        for (let i=0;i<count;i++) {
          const worker=startWorker();
          pool.push(worker);
          worker.onerror=()=>finish(new WorkerUnavailable("Không chạy được Web Worker."));
          worker.onmessageerror=()=>finish(new WorkerUnavailable("Không đọc được dữ liệu từ Web Worker."));
          worker.onmessage=({data}:MessageEvent<LiveWorkerOutput>)=>{
            if (closed) return;
            if (data.kind==="error") {finish(new Error(data.message));return;}
            if (data.kind==="ready") {
              if (++ready===count) clearTimeout(initDeadline);
              dispatch(worker);
              return;
            }
            if (data.kind!=="batch") return;
            commits=commits.then(async()=>{
              current=await commitLiveBatch(start.runId,data.result,start.activeMs+performance.now()-started,start.id);
              const now=performance.now();
              if (now-lastUpdate>=200||current.completed===schedule.games) {observe(current,count);lastUpdate=now;}
            });
            void commits.then(()=>{
              active--;
              dispatch(worker);
            },error=>finish(error instanceof Error?error:new Error(String(error))));
          };
          send(worker,{kind:"init",teams:start.teams,roster,options:start.options});
        }
      } catch {finish(new WorkerUnavailable("Không tạo được Web Worker."));}
    });
  }

  const result=phase(workers).catch(error=>{
    if (!stopped&&workers>1&&error instanceof WorkerUnavailable) return phase(1);
    throw error;
  });
  return {result,stop:()=>{stopped=true;stopPhase();}};
}
