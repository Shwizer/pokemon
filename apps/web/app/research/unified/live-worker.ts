import type { Profile } from "../../data";
import { runLeagueBatch, scheduleLeague, type LeagueBatch, type LeagueOptions } from "./live-bench";
import { prepareLineups, type LiveTeam } from "./live-model";
import { optimizeLiveTeams } from "./live-optimizer";

export type LiveWorkerInput=
  | {kind:"init"; teams:LiveTeam[]; roster:Profile[]; options:LeagueOptions}
  | {kind:"batch"; index:number}
  | {kind:"optimize"; teams:LiveTeam[]; roster:Profile[]};
export type LiveWorkerOutput=
  | {kind:"ready"}
  | {kind:"batch"; result:LeagueBatch}
  | {kind:"optimized"; result:ReturnType<typeof optimizeLiveTeams>}
  | {kind:"error"; message:string};

let setup:{schedule:ReturnType<typeof scheduleLeague>;lineups:ReturnType<typeof prepareLineups>}|undefined;
self.onmessage=({data}:MessageEvent<LiveWorkerInput>)=>{
  const send=(message:LiveWorkerOutput)=>self.postMessage(message);
  try {
    if (data.kind==="init") {
      const lineups=prepareLineups(data.teams,data.roster);
      setup={schedule:scheduleLeague(lineups.length,data.options),lineups};
      send({kind:"ready"});
    } else if (data.kind==="optimize") {
      send({kind:"optimized",result:optimizeLiveTeams(data.teams,data.roster)});
    } else {
      if (!setup) throw new Error("Worker chưa có đội hình.");
      send({kind:"batch",result:runLeagueBatch(setup.schedule,setup.lineups,data.index)});
    }
  } catch (error) {send({kind:"error",message:error instanceof Error?error.message:String(error)});}
};
