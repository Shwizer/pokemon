import type { Profile, RunRequest } from "../data";
import { runUnifiedBatch } from "./unified/batch";
import { requireDiagnostic } from "./unified/gate";

export type ResearchTask = {profiles: Profile[]; version: string} & (
  {kind:"simulate"; request:RunRequest} |
  {kind:"optimize"; opponents:string[]; locked:string[]; seed:number; scale:number}
);
self.onmessage = ({data}: MessageEvent<ResearchTask>) => {
  try {
    if (data.kind === "optimize") {requireDiagnostic(false);return;}
    const value=runUnifiedBatch(data.profiles,data.version,data.request,completed=>self.postMessage({kind:"progress",completed}));
    self.postMessage({kind:"done", value});
  } catch (error) {
    self.postMessage({kind:"error", message:error instanceof Error ? error.message : "Lỗi mô phỏng."});
  }
};
