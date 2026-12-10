import type { Profile, RunRequest } from "../data";
import { runUnifiedBatch } from "./unified/batch";
import { runGameBatch } from "./game/adapter";

export type ResearchTask={profiles:Profile[];version:string;request:RunRequest};
self.onmessage=({data}:MessageEvent<ResearchTask>)=>{
  try {
    const progress=(completed:number)=>self.postMessage({kind:"progress",completed});
    const value=data.request.engine==="game-core"
      ?runGameBatch(data.profiles,data.version,data.request,progress)
      :runUnifiedBatch(data.profiles,data.version,data.request,progress,true);
    self.postMessage({kind:"done",value});
  } catch (error) {
    self.postMessage({kind:"error",message:error instanceof Error?error.message:"Lỗi mô phỏng."});
  }
};
