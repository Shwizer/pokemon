import { rankTeams } from "../../team-ranking.ts";
import { Battle } from "./battle.ts";
import { gearForSides, LIVE_AI, LIVE_ENGINE, LIVE_PROFILE, liveBattleOptions, lineupKey, type LiveTeam, prepareLineups,
  type LeagueMode } from "./live-model.ts";

export const BATCH_GAMES=100;
export const MAX_PAIR_GAMES=10000;
export const MAX_BENCHMARK_SEED=0x7fffffff;
export type LeagueOptions={gamesPerPair:number;seed:number;mode?:LeagueMode};
export type PairTotals={aWins:number;bWins:number;draws:number;actions:number;timeouts:number;firstA:number;firstB:number;tieA:number;tieB:number};
export type LeagueBatch={index:number;totals:PairTotals};
export type LiveCheckpoint={
  id:"benchmark"|"benchmark-solo"; runId:string; dataHash:string; engine:string; policy:string; profile:string;
  teams:LiveTeam[]; teamKey:string; options:LeagueOptions;
  done:boolean[]; pairs:PairTotals[]; completed:number; activeMs:number;
};

const totalsKeys=["aWins","bWins","draws","actions","timeouts","firstA","firstB","tieA","tieB"] as const;
const empty=():PairTotals=>({aWins:0,bWins:0,draws:0,actions:0,timeouts:0,firstA:0,firstB:0,tieA:0,tieB:0});
export const pairGames=(row:PairTotals)=>row.aWins+row.bWins+row.draws;

export function scheduleLeague(teamCount:number,options:LeagueOptions) {
  const {gamesPerPair,seed}=options;
  const pairs:number[][]=[];
  for (let i=0;i<teamCount;i++) for (let j=i+1;j<teamCount;j++) pairs.push([i,j]);
  if (!pairs.length||!Number.isInteger(gamesPerPair)||gamesPerPair<2||gamesPerPair>MAX_PAIR_GAMES||gamesPerPair%2||
      !Number.isInteger(seed)||seed<0||seed+pairs.length*gamesPerPair/2-1>MAX_BENCHMARK_SEED) {
    throw new Error(`Chọn số trận chẵn từ 2 đến ${MAX_PAIR_GAMES} mỗi cặp và seed trong phạm vi cho phép.`);
  }
  const batchesPerPair=Math.ceil(gamesPerPair/BATCH_GAMES);
  return {pairs,batchesPerPair,batches:pairs.length*batchesPerPair,games:pairs.length*gamesPerPair,options};
}

export function batchRange(schedule:ReturnType<typeof scheduleLeague>,index:number) {
  if (!Number.isInteger(index)||index<0||index>=schedule.batches) throw new Error("Batch nằm ngoài lịch.");
  const pair=Math.floor(index/schedule.batchesPerPair);
  const start=(index%schedule.batchesPerPair)*BATCH_GAMES;
  return {pair,start,end:Math.min(start+BATCH_GAMES,schedule.options.gamesPerPair)};
}

export function runLeagueBatch(schedule:ReturnType<typeof scheduleLeague>,lineups:ReturnType<typeof prepareLineups>,index:number,detailed=false):LeagueBatch {
  const {pair,start,end}=batchRange(schedule,index);
  const [a,b]=schedule.pairs[pair];
  const lookup=[lineups[a].profiles,lineups[b].profiles] as const;
  const gear=[gearForSides(lineups[a].gear,lineups[b].gear),gearForSides(lineups[b].gear,lineups[a].gear)];
  const totals=empty();
  for (let game=start;game<end;game++) {
    const swapped=game%2===1;
    const teams=swapped?[lookup[1],lookup[0]] as const:lookup;
    const seed=schedule.options.seed+(pair*schedule.options.gamesPerPair+game-(game%2))/2;
    const options=liveBattleOptions(seed,detailed,0,gear[Number(swapped)]);
    const battle=new Battle(teams,schedule.options.mode==="solo"?{...options,format:"solo"}:options);
    const result=battle.run();
    if (result.winner==="draw") totals.draws++;
    else if (result.winner===(swapped?"right":"left")) totals.aWins++;
    else totals.bWins++;
    totals.actions+=result.actions;
    totals.timeouts+=Number(result.timeout);
    if (battle.firstActor) totals[battle.firstActor.side===Number(swapped)?"firstA":"firstB"]++;
    if (battle.openingTie) totals[swapped?"tieB":"tieA"]++;
  }
  return {index,totals};
}

export function makeCheckpoint(runId:string,dataHash:string,teams:LiveTeam[],options:LeagueOptions):LiveCheckpoint {
  const schedule=scheduleLeague(teams.length,options);
  return {id:options.mode==="solo"?"benchmark-solo":"benchmark",runId,dataHash,engine:LIVE_ENGINE,policy:LIVE_AI,profile:LIVE_PROFILE,
    teams,teamKey:lineupKey(teams),options,done:Array(schedule.batches).fill(false),pairs:schedule.pairs.map(empty),
    completed:0,activeMs:0};
}

export function checkpointMatches(checkpoint:LiveCheckpoint,dataHash:string,teams:readonly LiveTeam[],mode:LeagueMode="dex") {
  return checkpoint.id===(mode==="solo"?"benchmark-solo":"benchmark")&&checkpoint.engine===LIVE_ENGINE&&checkpoint.profile===LIVE_PROFILE&&checkpoint.policy===LIVE_AI&&
    (checkpoint.options.mode??"dex")===mode&&checkpoint.dataHash===dataHash&&checkpoint.teamKey===lineupKey(teams);
}

export function accumulateBatch(checkpoint:LiveCheckpoint,batch:LeagueBatch,activeMs:number) {
  const schedule=scheduleLeague(checkpoint.teams.length,checkpoint.options);
  const {pair,start,end}=batchRange(schedule,batch.index);
  if (checkpoint.done[batch.index]) return checkpoint;
  if (pairGames(batch.totals)!==end-start||totalsKeys.some(key=>!Number.isSafeInteger(batch.totals[key])||batch.totals[key]<0)) {
    throw new Error("Kết quả batch thiếu trận hoặc có thống kê không hợp lệ.");
  }
  const next={...checkpoint,done:[...checkpoint.done],pairs:[...checkpoint.pairs],
    completed:checkpoint.completed+end-start,activeMs:Math.max(activeMs,checkpoint.activeMs)};
  const row={...next.pairs[pair]};
  for (const key of totalsKeys) row[key]+=batch.totals[key];
  next.pairs[pair]=row;
  next.done[batch.index]=true;
  return next;
}

export function leagueResults(checkpoint:LiveCheckpoint) {
  const schedule=scheduleLeague(checkpoint.teams.length,checkpoint.options);
  if (checkpoint.completed!==schedule.games||checkpoint.done.length!==schedule.batches||!checkpoint.done.every(Boolean)||
      checkpoint.pairs.length!==schedule.pairs.length||checkpoint.pairs.some(row=>pairGames(row)!==checkpoint.options.gamesPerPair)) return;
  const matches=schedule.pairs.map(([a,b],i)=>{
    const totals=checkpoint.pairs[i];
    return {...totals,a:checkpoint.teams[a].id,b:checkpoint.teams[b].id,meanActions:totals.actions/pairGames(totals)};
  });
  const standings=rankTeams(matches).map(row=>({...row,winRate:row.wins/row.played}));
  return {matches,standings};
}
