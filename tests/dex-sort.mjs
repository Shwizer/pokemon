import assert from "node:assert/strict";
import {test} from "node:test";
import {compareDexProfiles,nextDexSort} from "../apps/web/app/dex-sort.ts";
const columns=["hp","dam","crit","def","arm","speed","bst"];
const profile=(name,value)=>({name,bst:value,stats:Object.fromEntries(columns.slice(0,-1).map(key=>[key,value]))});
test("default, new column and repeated header click directions",()=>{
  let sort={key:"name",direction:"asc"};
  for(const key of columns){
    sort=nextDexSort(sort,key);assert.deepEqual(sort,{key,direction:"desc"});
    sort=nextDexSort(sort,key);assert.deepEqual(sort,{key,direction:"asc"});
  }
  assert.deepEqual(nextDexSort(sort,"name"),{key:"name",direction:"asc"});
  assert.deepEqual(nextDexSort({key:"name",direction:"asc"},"name"),{key:"name",direction:"desc"});
});
test("all seven stat columns sort both ways, break ties by name and keep unknowns last",()=>{
  const rows=[profile("Zekrom",10),profile("Arceus",20),profile("Overlord Aerodactyl",10),profile("Unknown",null)];
  const names=(key,direction)=>[...rows].sort((a,b)=>compareDexProfiles(a,b,{key,direction})).map(p=>p.name);
  for(const key of columns){
    assert.deepEqual(names(key,"desc"),["Arceus","Overlord Aerodactyl","Zekrom","Unknown"]);
    assert.deepEqual(names(key,"asc"),["Overlord Aerodactyl","Zekrom","Arceus","Unknown"]);
  }
  assert.deepEqual(names("name","asc"),["Overlord Aerodactyl","Arceus","Unknown","Zekrom"]);
  assert.deepEqual(names("name","desc"),["Zekrom","Unknown","Arceus","Overlord Aerodactyl"]);
});
