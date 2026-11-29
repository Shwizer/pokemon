import type { Profile, Stat } from "./data.ts";
import { displayPokemonName } from "./display-terms.ts";

export type DexSortKey = "name" | Stat | "bst";
export type DexSortState = {key:DexSortKey;direction:"asc"|"desc"};
export function defaultDexDirection(key:DexSortKey):DexSortState["direction"] {
  return key==="name"?"asc":"desc";
}
export function nextDexSort(current:DexSortState,key:DexSortKey):DexSortState {
  return {key,direction:current.key===key?(current.direction==="asc"?"desc":"asc"):defaultDexDirection(key)};
}
export function compareDexProfiles(a:Profile,b:Profile,sort:DexSortState):number {
  const nameOrder=displayPokemonName(a.name).localeCompare(displayPokemonName(b.name),"vi");
  const sign=sort.direction==="asc"?1:-1;
  if(sort.key==="name")return sign*nameOrder;
  const av=sort.key==="bst"?a.bst:a.stats[sort.key];
  const bv=sort.key==="bst"?b.bst:b.stats[sort.key];
  if(av==null||bv==null)return av==null?(bv==null?nameOrder:1):-1;
  return sign*(av-bv)||nameOrder;
}
