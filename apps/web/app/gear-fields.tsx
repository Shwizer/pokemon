import { displayCombatText } from "./display-terms";
import { amplifiers, equipment, itemFits, type AmplifierId, type GearBuild, type ItemId } from "./research/unified/equipment";

export function GearFields({profile,build,disabled,onChange}:{profile:string;build?:GearBuild;disabled:boolean;
  onChange:(gear:GearBuild|undefined)=>void}) {
  return <>
    <label className="field">Đạo cụ<select aria-label="Đạo cụ" disabled={disabled||!profile} value={build?.item??""} onChange={e=>{
      const item=e.target.value as ItemId;
      onChange(item?{item,amplifier:build?.amplifier}:undefined);
    }}>
      <option value="">Không chọn</option>
      {(Object.keys(equipment) as ItemId[]).filter(id=>itemFits(id,profile)).map(id=><option key={id} value={id}>{displayCombatText(equipment[id].name)}</option>)}
    </select></label>
    {build&&<label className="field">Khuếch đại<select aria-label="Khuếch đại" disabled={disabled} value={build.amplifier??""} onChange={e=>{
      const amplifier=e.target.value as AmplifierId;
      onChange(amplifier?{...build,amplifier}:{item:build.item});
    }}>
      <option value="">Không chọn</option>
      {Object.entries(amplifiers).map(([id,name])=><option key={id} value={id}>{name}</option>)}
    </select></label>}
  </>;
}
