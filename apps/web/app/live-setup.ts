"use client";

import { useEffect, useMemo, useState } from "react";
import type { Catalog } from "./data";
import { benchmarkRoster } from "./research/unified/coverage-tier";
import { automaticTeams } from "./research/unified/live-optimizer";
import { eligibleProfiles, liveDataHash, soloTeams } from "./research/unified/live-model";
import { readLiveTeams } from "./storage";

export function useLiveSetup(data:Catalog,solo=false) {
  const ready=useMemo(()=>benchmarkRoster(data.profiles),[data.profiles]);
  const referenceOnly=ready.length<(solo?2:4);
  const roster=useMemo(()=>referenceOnly?eligibleProfiles(data.profiles):ready,[data.profiles,ready,referenceOnly]);
  const [setup,setSetup]=useState<{
    catalog:Catalog;hash:string;saved:Awaited<ReturnType<typeof readLiveTeams>>;initial:ReturnType<typeof automaticTeams>;
  }>();
  const [error,setError]=useState("");
  useEffect(()=>{
    let active=true;
    setError("");setSetup(undefined);
    void Promise.all([liveDataHash(data),solo?Promise.resolve(undefined):readLiveTeams()]).then(([hash,saved])=>{
      if (active) setSetup({catalog:data,hash,saved,initial:solo?soloTeams(roster):automaticTeams(roster)});
    }).catch(problem=>{if (active) setError(problem instanceof Error?problem.message:String(problem));});
    return ()=>{active=false;};
  },[data.version,data.documents,data.equipmentSha256,data.profiles,data.teams,roster,solo]);
  const current=setup?.catalog.profiles===data.profiles&&setup.catalog.teams===data.teams&&
    setup.catalog.documents===data.documents&&setup.catalog.equipmentSha256===data.equipmentSha256;
  return {
    roster,referenceOnly,researchReady:ready.length,setup:current?setup:undefined,error,
    replaceSaved:(saved:Awaited<ReturnType<typeof readLiveTeams>>)=>setSetup(value=>value?{...value,saved}:value),
  };
}
