import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { importGameEvidence } from "../apps/web/app/research/unified/evidence.ts";

const {values}=parseArgs({options:{input:{type:"string"}}});
if (!values.input) throw new Error("Usage: node tools/game-evidence-v40.mjs --input <observations.json>");
const raw=readFileSync(values.input);
if (raw.length>2_000_000) throw new Error("Evidence file must be at most 2 MB.");
console.log(JSON.stringify(importGameEvidence(JSON.parse(raw)),null,2));
