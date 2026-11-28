export type BenchmarkMatch = {
  a:string; b:string; aWins:number; bWins:number; draws:number; meanActions:number;
};

type Tally = {wins:number; losses:number; draws:number};

export function rankTeams(matches:BenchmarkMatch[]) {
  const scores = new Map<string,Tally>();
  const record = (id:string, wins:number, losses:number, draws:number) => {
    const row = scores.get(id) ?? {wins:0, losses:0, draws:0};
    row.wins += wins;
    row.losses += losses;
    row.draws += draws;
    scores.set(id,row);
  };
  for (const match of matches) {
    record(match.a,match.aWins,match.bWins,match.draws);
    record(match.b,match.bWins,match.aWins,match.draws);
  }
  const ordered = Array.from(scores,([id,row])=>({
    id, ...row, points:3*row.wins+row.draws, played:row.wins+row.losses+row.draws,
  })).sort((a,b)=>b.points-a.points);
  let place = 1;
  return ordered.map((row,i)=>{
    if (i > 0 && row.points !== ordered[i-1].points) place = i+1;
    return {...row, rank:place};
  });
}

export function historicalMatches(body:string) {
  const scenarios = new Map<string,BenchmarkMatch[]>();
  for (const line of body.split("\n")) {
    if (!/^\| [a-z_]+ \| (Paldea|Unova|Galar) \| (Paldea|Unova|Galar) \|/.test(line)) continue;
    const [scenario,a,b,aWins,bWins,draws,meanActions] = line.trim().slice(1,-1).split("|").map(cell=>cell.trim());
    const rows = scenarios.get(scenario) ?? [];
    rows.push({a:a.toLowerCase(),b:b.toLowerCase(),aWins:Number(aWins),bWins:Number(bWins),
      draws:Number(draws),meanActions:Number(meanActions)});
    scenarios.set(scenario,rows);
  }
  return Array.from(scenarios,([id,matches])=>({id,matches}));
}

export type BenchmarkLineup = {id:string;name:string;ids:string[];reused:string[]};
export type TeamBenchmark = {
  sourceVersion:string;sourceSha256:string;mechanicsSha256:string;engineVersion:string;modelVersion:string;
  profileCount:number;repeatCount:number;seed:number;countPerPair:number;assumptions:string[];
  lineups:BenchmarkLineup[];
  scenarios:{id:string;scale:number;strategy:string;matches:BenchmarkMatch[]}[];
};

let cached:Promise<TeamBenchmark>|undefined;
export function loadTeamBenchmark(url:string) {
  cached ??= fetch(url).then(response=>{
    if (!response.ok) throw new Error("Không tải được benchmark đội hình.");
    return response.json() as Promise<TeamBenchmark>;
  }).catch(error=>{cached=undefined;throw error;});
  return cached;
}

/** Add equally sized scenarios while preserving the matchup orientation. */
export function aggregateMatches(scenarios:{matches:BenchmarkMatch[]}[]) {
  const combined = new Map<string,BenchmarkMatch>();
  for (const scenario of scenarios) {
    for (const match of scenario.matches) {
      const key=`${match.a}:${match.b}`;
      const previous=combined.get(key);
      if (!previous) {
        combined.set(key,{...match});
        continue;
      }
      const aCount=previous.aWins+previous.bWins+previous.draws;
      const bCount=match.aWins+match.bWins+match.draws;
      previous.meanActions=(previous.meanActions*aCount+match.meanActions*bCount)/(aCount+bCount);
      previous.aWins+=match.aWins;
      previous.bWins+=match.bWins;
      previous.draws+=match.draws;
    }
  }
  return Array.from(combined.values());
}
