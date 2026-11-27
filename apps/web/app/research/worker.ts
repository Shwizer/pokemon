import type { Profile, RunRequest } from "../data";
import { optimize, runBatch } from "./engine";

export type ResearchTask = {profiles: Profile[]; version: string} & (
  {kind:"simulate"; request:RunRequest} |
  {kind:"optimize"; opponents:string[]; locked:string[]; seed:number; scale:number}
);
self.onmessage = ({data}: MessageEvent<ResearchTask>) => {
  try {
    const value = data.kind === "simulate"
      ? runBatch(data.profiles, data.version, data.request, completed => self.postMessage({kind:"progress", completed}))
      : optimize(data.profiles, data.version, data.opponents, data.locked, data.seed, data.scale);
    self.postMessage({kind:"done", value});
  } catch (error) {
    self.postMessage({kind:"error", message:error instanceof Error ? error.message : "Lỗi mô phỏng."});
  }
};
