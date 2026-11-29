import type { Profile, RunRequest } from "../data";
import { runUnifiedBatch } from "./unified/batch";

export type ResearchTask={profiles:Profile[];version:string;request:RunRequest};
self.onmessage=({data}:MessageEvent<ResearchTask>)=>{
  try {
    const value=runUnifiedBatch(data.profiles,data.version,data.request,completed=>self.postMessage({kind:"progress",completed}),true);
    self.postMessage({kind:"done",value});
  } catch (error) {
    self.postMessage({kind:"error",message:error instanceof Error?error.message:"Lỗi mô phỏng."});
  }
};
