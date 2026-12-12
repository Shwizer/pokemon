import {createHash} from "node:crypto";
import {readFileSync, writeFileSync} from "node:fs";
import {parseArgs} from "node:util";
import {ENGINE_VERSION, simulate, teamProblem} from "./archive/roster-v1/engine.ts";
import {buildRosterModel, ROSTER_MODEL_VERSION, rosterAssumptions} from "./archive/roster-v1/roster-model.ts";
import {createLineups} from "./roster.mjs";

const catalog = new URL("../apps/web/public/catalog/2.0.json", import.meta.url);
const output = new URL("../reports/archive/catalog/team-benchmark.json", import.meta.url);
const snapshot = readFileSync(catalog);
const data = JSON.parse(snapshot);
const {values} = parseArgs({options:{
  count:{type:"string", default:"40"},
  seed:{type:"string", default:"1000"},
  scales:{type:"string", default:".4,.6,.8"},
  strategies:{type:"string", default:"balanced,focus,defensive"},
  legacy:{type:"boolean"},
  write:{type:"boolean"},
  check:{type:"boolean"},
}});
if (!values.legacy) throw new Error("Báo cáo roster-1.0 lưu trữ yêu cầu --legacy. Engine v3.6 (tools/unified-diagnostic.mjs) đã gỡ cùng Unified; xem lịch sử git.");
const count = Number(values.count);
const seed = Number(values.seed);
const scales = values.scales.split(",").map(Number);
const strategies = values.strategies.split(",");
if (!Number.isInteger(count) || count < 2 || count > 10000 || count % 2 !== 0 ||
    !Number.isInteger(seed) || seed < 0 || seed + count / 2 - 1 > 2**32-1 ||
    scales.some(s => ![.2,.4,.6,.8,.9].includes(s)) ||
    strategies.some(s => !["balanced","focus","defensive"].includes(s)) ||
    new Set(scales).size !== scales.length || new Set(strategies).size !== strategies.length ||
    (values.write && values.check)) {
  throw new Error("Dùng --count số chẵn từ 2 đến 10000, --seed hợp lệ, --scales .4,.6,.8 và --strategies balanced,focus,defensive.");
}
const profiles = new Map(data.profiles.map(p=>[p.id,p]));
const {model, builds} = buildRosterModel(data.profiles);
const lineups = createLineups(data.profiles,data.teams,model.attacks);
const teams = lineups.map(team=>({...team,members:team.ids.map(id=>profiles.get(id))}));
for (const team of teams) {
  if (team.members.length!==3 || teamProblem(team.members)) throw new Error(`Đội không hợp lệ: ${team.name}`);
}

const started = performance.now();
const scenarios = scales.flatMap(scale => strategies.map(strategy => {
  const matches = [];
  for (let i = 0; i < teams.length - 1; i++) {
    for (let j = i + 1; j < teams.length; j++) {
      const a = teams[i], b = teams[j];
      const match = {a:a.id, b:b.id, aWins:0, bWins:0, draws:0, meanActions:0};
      let actions = 0;
      for (let offset = 0; offset < count; offset++) {
        const reverse = offset % 2 === 1;
        const [left,right] = reverse ? [b.members,a.members] : [a.members,b.members];
        const result = simulate(left,right,{scale,strategy},seed+Math.floor(offset/2),false,model);
        actions += result.actions;
        if (result.winner === "draw") match.draws++;
        else if (result.winner === (reverse ? "right" : "left")) match.aWins++;
        else match.bWins++;
      }
      match.meanActions = actions/count;
      matches.push(match);
    }
  }
  return {id:`${scale}:${strategy}`, scale, strategy, matches};
}));
const report = {
  lineups, builds, modelVersion:ROSTER_MODEL_VERSION,
  engineVersion:ENGINE_VERSION, seed, countPerPair:count, assumptions:rosterAssumptions, scenarios,
  profileCount:profiles.size, repeatCount:lineups.reduce((count,team)=>count+team.reused.length,0),
  sourceVersion:data.version, sourceSha256:data.sha256, mechanicsSha256:data.documents.mechanics.sha256,
  catalogSha256:createHash("sha256").update(snapshot).digest("hex"),
};
const serialized = JSON.stringify(report,null,2)+"\n";
if (values.write) {
  writeFileSync(output,serialized);
  console.log(`${teams.length} đội · ${scenarios.length} kịch bản · ${scenarios.reduce((sum,s)=>sum+s.matches.length*count,0)} trận`);
} else if (values.check) {
  if (readFileSync(output,"utf8") !== serialized) throw new Error("Benchmark đã đổi. Chạy node tools/benchmark.mjs --legacy --write.");
  console.log("Benchmark khớp với danh sách, dữ liệu và engine hiện hành.");
} else {
  console.log(JSON.stringify({...report,seconds:(performance.now()-started)/1000},null,2));
}
