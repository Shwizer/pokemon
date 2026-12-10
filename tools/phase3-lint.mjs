import assert from "node:assert/strict";
import { existsSync,readdirSync,readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import ts from "../apps/web/node_modules/typescript/lib/typescript.js";

const app=new URL("../apps/web/app/",import.meta.url);
const root=new URL("research/unified/",app);
const files=readdirSync(root).filter(name=>name.endsWith(".ts"));
const absolute=name=>fileURLToPath(new URL(name,root));
const profileSource=fileURLToPath(new URL("data.ts",app));

function combatLint(overrides={}) {
  const config=ts.parseJsonConfigFileContent(ts.readConfigFile(fileURLToPath(new URL("../apps/web/tsconfig.json",import.meta.url)),
    ts.sys.readFile).config,ts.sys,fileURLToPath(new URL("../apps/web/",import.meta.url)));
  const host=ts.createCompilerHost(config.options);
  const read=host.readFile.bind(host);
  host.readFile=file=>overrides[file]??read(file);
  const program=ts.createProgram(files.map(absolute),config.options,host);
  const checker=program.getTypeChecker();
  const issues=[];
  const handlers=new Map();
  const shapes=new Map();
  const profile=program.getSourceFile(profileSource).statements.find(node=>ts.isTypeAliasDeclaration(node)&&node.name.text==="Profile");
  const profileType=checker.getTypeAtLocation(profile);
  const isProfile=type=>type.isUnionOrIntersection()?type.types.some(isProfile):
    !(type.flags&(ts.TypeFlags.Any|ts.TypeFlags.Unknown))&&checker.isTypeAssignableTo(type,profileType);
  const fromProfile=(node,key)=>isProfile(checker.getTypeAtLocation(node))&&(key==="stats"||key===undefined);
  const direct=(node,key)=> {
    const property=key===undefined?checker.getSymbolAtLocation(node):null;
    return Boolean(property?.declarations?.some(decl=>ts.isPropertySignature(decl)&&decl.getSourceFile().fileName===profileSource&&
      decl.name.getText()==="stats"));
  };

  const migrated=new Map([["cosmic",new Set(["available","select","contextualChoice"])],
    ["calm-mind",new Set(["contextualChoice"])]]);
  for (const file of files) {
    const source=program.getSourceFile(absolute(file));
    const fault=(node,rule)=>issues.push(`${file}:${source.getLineAndCharacterOfPosition(node.getStart(source)).line+1} ${rule}`);
    function visit(node,member) {
      const method=ts.isMethodDeclaration(node)||ts.isConstructorDeclaration(node)?(node.name?.getText(source)??"constructor"):member;
      let read=false;
      if (ts.isPropertyAccessExpression(node)) read=fromProfile(node.expression,node.name.text)||direct(node.name);
      if (ts.isElementAccessExpression(node)) {
        read=fromProfile(node.expression,ts.isStringLiteralLike(node.argumentExpression)?node.argumentExpression.text:undefined);
      }
      if (ts.isBindingElement(node)&&ts.isObjectBindingPattern(node.parent)) {
        const owner=node.parent.parent;
        const initializer=ts.isVariableDeclaration(owner)?owner.initializer:undefined;
        const value=node.propertyName??node.name;
        const key=ts.isIdentifier(value)||ts.isStringLiteralLike(value)?value.text:undefined;
        if (initializer) read=fromProfile(initializer,key);
        else if (ts.isParameter(owner)) read=isProfile(checker.getTypeAtLocation(owner))&&(key==="stats"||key===undefined);
      }
      if (read) {
        let owner=node.parent;
        while (owner&&!ts.isFunctionDeclaration(owner)) owner=owner.parent;
        // combatBaseline chỉ được gọi trong constructor của Unit để chọn chỉ số PetConfig của game hoặc chỉ số dự án đã quy đổi.
        const baseline=file==="unit.ts"&&owner?.name?.getText(source)==="combatBaseline";
        const setup=baseline||file==="unit.ts"&&method==="constructor"&&ts.isCallExpression(node.parent)&&
          node.parent.expression.getText(source)==="initialBattleStats"&&node.parent.arguments[0]===node;
        if (!setup&&!["live-model.ts","team-search.ts","coverage-tier.ts"].includes(file)) fault(node,"Base Stats ngoài khởi tạo");
      }
      if (ts.isIdentifier(node)&&["specs","phase2Specs","accuracyBySkill","releaseCorrections"].includes(node.text))
        fault(node,"Nguồn định nghĩa cũ");
      if (ts.isBinaryExpression(node)&&[ts.SyntaxKind.EqualsEqualsEqualsToken,ts.SyntaxKind.ExclamationEqualsEqualsToken].includes(node.operatorToken.kind)) {
        const literal=ts.isStringLiteralLike(node.left)?node.left:ts.isStringLiteralLike(node.right)?node.right:undefined;
        const allowed=literal&&migrated.get(literal.text);
        const compared=literal===node.left?node.right:node.left;
        const effectField=ts.isPropertyAccessExpression(compared)&&compared.name.text==="effect"||
          ts.isIdentifier(compared)&&compared.text==="effect";
        if (allowed&&effectField&&file!=="mechanic-registry.ts"&&!allowed.has(method)) fault(node,`Logic cũ trùng registry: ${literal.text}`);
      }
      if (file==="mechanic-registry.ts"&&ts.isVariableDeclaration(node)&&["operations","callbacks"].includes(node.name.getText(source))) {
        const init=node.initializer;
        assert.ok(ts.isSatisfiesExpression(init)&&ts.isObjectLiteralExpression(init.expression));
        for (const p of init.expression.properties) {
          const name=p.name.text;
          if (handlers.has(name)) fault(p,`Handler trùng: ${name}`);
          handlers.set(name,p);
          if (!ts.isPropertyAssignment(p)) continue;
          // Function text excluding trivia, so a second registry entry cannot copy an implementation under another name.
          const scanner=ts.createScanner(ts.ScriptTarget.Latest,true,ts.LanguageVariant.Standard,p.initializer.getText(source));
          const tokens=[];
          for(let token=scanner.scan();token!==ts.SyntaxKind.EndOfFileToken;token=scanner.scan()) tokens.push(scanner.getTokenText());
          const shape=tokens.join(" ");
          if (shapes.has(shape)) fault(p,`Handler trùng chức năng theo biểu thức: ${name} / ${shapes.get(shape)}`);
          shapes.set(shape,name);
        }
      }
      ts.forEachChild(node,child=>visit(child,method));
    }
    visit(source);
  }
  return {issues,count:handlers.size};
}

for (const island of ["engine.ts","moves.json","roster-model.ts","catalog-league.ts"]) {
  assert.ok(!existsSync(new URL("research/"+island,app)),`Nguồn lịch sử còn trong web: ${island}`);
}
const result=combatLint();
assert.deepEqual(result.issues,[]);
assert.ok(result.count>0);
if (process.argv.includes("--self-test")) {
  const opening=absolute("opening.ts"),battle=absolute("battle.ts"),registry=absolute("mechanic-registry.ts");
  const probes=combatLint({
    [opening]:readFileSync(opening,"utf8")+[
      '\nimport type { Profile as ImportedForm } from "../../data";',
      'function leak(form: ImportedForm) { const renamed=form; return renamed["stats"]; }',
      'function destructure(form: ImportedForm) { const {stats:values}=form; return values; }',
      'function param({stats}: ImportedForm) { return stats; }',
    ].join("\n"),
    [battle]:readFileSync(battle,"utf8").replace("private beforeCast(u:Unit,s:Skill) {",
      'private beforeCast(u:Unit,s:Skill) { if (s.effect === "calm-mind") u.gauge+=1;'),
    [registry]:readFileSync(registry,"utf8").replace("  modifier:modify,","  modifier:modify,\n  modifierAlias:modify,"),
  }).issues;
  assert.equal(probes.filter(issue=>issue.includes("Base Stats")).length,3,probes.join("\n"));
  assert.equal(probes.filter(issue=>issue.includes("Logic cũ")).length,1);
  assert.equal(probes.filter(issue=>issue.includes("trùng chức năng")).length,1);
}
console.log(`Phase 3 lint: ${result.count} handler, archive isolation, migrated paths and typed Base Stats checks passed.`);
