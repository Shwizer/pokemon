import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import ts from "../apps/web/node_modules/typescript/lib/typescript.js";

const root=new URL("../apps/web/app/research/unified/",import.meta.url);
const registryNames=new Set();
const allowedOldEffects=new Set(["cosmic","calm-mind"]);
for (const file of readdirSync(root).filter(name=>name.endsWith(".ts"))) {
  const source=ts.createSourceFile(file,readFileSync(new URL(file,root),"utf8"),ts.ScriptTarget.Latest,true);
  const content=source.getFullText();
  if (file==="skills.ts") {
    assert.doesNotMatch(content,/\b(specs|phase2Specs|accuracyBySkill|releaseCorrections)\b/,"Nguồn định nghĩa cũ còn trong skills");
  }
  if (file==="battle.ts") {
    for (const effect of allowedOldEffects) {
      const lines=content.split("\n").filter(line=>line.includes(`effect==="${effect}"`));
      for (const line of lines) assert.match(line,/score|rageRoar|count|policy/,`Logic cũ trùng registry: ${effect}`);
    }
  }
  function visit(node) {
    if (ts.isPropertyAccessExpression(node)&&node.name.text==="stats"&&
        ts.isIdentifier(node.expression)&&["profile","p","sourceProfile"].includes(node.expression.text)) {
      const safe=["live-model.ts","team-search.ts","coverage-tier.ts"].includes(file)||file==="unit.ts"&&ts.isCallExpression(node.parent)&&
        node.parent.expression.getText(source)==="initialBattleStats";
      assert.ok(safe,`Base Stats ngoài khởi tạo: ${file}:${source.getLineAndCharacterOfPosition(node.pos).line+1}`);
    }
    if (file==="mechanic-registry.ts"&&ts.isVariableDeclaration(node)&&node.name.getText(source)==="operations") {
      assert.ok(ts.isSatisfiesExpression(node.initializer)&&ts.isObjectLiteralExpression(node.initializer.expression));
      for (const p of node.initializer.expression.properties) {
        const name=p.name.text;
        assert.ok(!registryNames.has(name),`Handler trùng: ${name}`);
        registryNames.add(name);
      }
    }
    ts.forEachChild(node,visit);
  }
  visit(source);
}
assert.ok(registryNames.size>0);
console.log(`Phase 3 lint: ${registryNames.size} unique operations, Base Stats limited to initialization and eligibility.`);
