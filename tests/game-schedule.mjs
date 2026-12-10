import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { schedule } from "../apps/web/app/research/unified/scheduler.ts";

// Fixture sinh bằng tools/game-oracle/schedule-cases.lua (hàm lập lịch thật của game, Lua 2024-09-14).
const fixture=JSON.parse(readFileSync(new URL("../data/game/2024-09-14/schedule-parity.json",import.meta.url)));

test("thứ tự lượt và thời điểm hành động khớp game (Speed, hoà, đổi Speed và AP giữa trận)",()=>{
  assert.equal(fixture.schema,"game-schedule-parity/1");
  assert.ok(fixture.rows.length>=500);
  let mismatched=0, changed=0;
  for (const [speeds,changes,options,deltas] of fixture.rows) {
    const units=speeds.split(" ").map((value,i)=>{
      const unit={option:i<3?i+1:i+8,side:i<3?0:1,slot:i%3,gauge:0,speed:Number(value),clockVersion:0};
      unit.stats={normalized:()=>unit.speed};
      return unit;
    });
    const after=new Map();
    for (const change of changes?changes.split(";"):[]) {
      const [k,u,kind,value]=change.split(":");
      after.set(Number(k),[...(after.get(Number(k))??[]),[Number(u),kind,Number(value)]]);
    }
    if (after.size) changed++;
    let now=0, expected=0, ok=true;
    for (let i=0;i<options.length;i++) {
      const next=schedule(units,()=>0,"seeded",undefined,now,0);
      expected+=deltas[i];
      if (next.actor.option!==options[i]||next.time!==expected) {ok=false;break;}
      now=next.time;
      for (const [u,kind,value] of after.get(i+1)??[]) {
        const unit=units[u-1];
        if (kind==="s") unit.speed=value; else unit.gauge+=value;
        unit.clockVersion++;
      }
    }
    if (!ok) mismatched++;
  }
  assert.ok(changed>=200);
  assert.equal(mismatched,0);
});
