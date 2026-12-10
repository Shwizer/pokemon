import { gameRules } from "./research-model.ts";
/**
 * Lập lịch lượt theo game (Lua 2024-09-14, fight/battle.lua Battle:getNextAction, fight/pet.lua Pet:setTime/toNextActionTime/preAction).
 * - AP nguyên, Max_AP=100000. speed = max(Speed,1)/Max_AP. Mỗi con giữ lastCountTime và nextActionTime.
 * - setTime(now): apChange=floor(speed×(now−floor(last))); nếu >0 thì AP+=apChange và last=now+vị trí/1000
 *   (vị trí 1..3 bên công, 11..13 bên thủ); next=last+(Max_AP−AP)/speed.
 * - Game gọi setTime khi Speed hoặc AP đổi. Ở đây phát hiện thay đổi ở lần lập lịch kế tiếp và gọi với thời điểm của lượt trước:
 *   mọi thay đổi trong một lượt của game đều xảy ra ở thời điểm đó, nên kết quả như nhau khi mỗi con chỉ đổi Speed một lần trong lượt.
 * - Chọn người hành động: danh sách [c1,t1,c2,t2,c3,t3] (còn sống), sắp bằng table.sort của Lua theo nextActionTime;
 *   hoà thì thứ tự do thuật toán quicksort của Lua quyết định. Thời điểm hành động = floor(max(next, now)).
 * - preAction: AP=0 rồi setTime.
 */
export const GAUGE_THRESHOLD=gameRules.maxAp;
const MAX_AP=GAUGE_THRESHOLD;
/** `clockVersion` tăng mỗi khi có hiệu ứng đụng tới Speed hoặc AP (game gọi setTime cả khi giá trị không đổi). */
type Actor = {gauge:number;side?:0|1;slot?:number;clockVersion?:number;stats:{normalized:(stat:"speed")=>number}};
type Clock = {last:number;next:number;speed:number;ap:number;version:number};
const clocks=new WeakMap<object,Clock>();

function option(actor:Actor, attacker:0|1) {return (actor.side===attacker?0:10)+(actor.slot??0)+1;}
function setTime(actor:Actor, clock:Clock, now:number, attacker:0|1) {
  clock.ap=actor.gauge;
  clock.speed=actor.stats.normalized("speed");
  const speed=(clock.speed>1?clock.speed:1)/MAX_AP;
  const change=Math.floor(speed*(now-Math.floor(clock.last)));
  if (change>0) {
    clock.last=now+(speed>1?0:option(actor,attacker)/1000);
    clock.ap+=change;
    actor.gauge=clock.ap;
  }
  clock.next=clock.last+(MAX_AP-clock.ap)/speed;
  clock.version=actor.clockVersion??0;
}
function clockOf(actor:Actor, now:number, attacker:0|1) {
  let clock=clocks.get(actor);
  if (!clock) {
    clock={last:0,next:0,speed:NaN,ap:0,version:NaN};
    clocks.set(actor,clock);
    actor.gauge=actor.gauge||0;
  }
  if (clock.version!==(actor.clockVersion??0)||clock.speed!==actor.stats.normalized("speed")||clock.ap!==actor.gauge) setTime(actor,clock,now,attacker);
  return clock;
}

/** Bản chép auxsort/partition của Lua 5.3 (ltablib.c) cho mảng nhỏ (dưới RANLIMIT=100, chốt giữa, không ngẫu nhiên). */
export function luaSort<T>(a:T[], less:(l:T,r:T)=>boolean) {
  const swap=(i:number,j:number)=>{const t=a[i];a[i]=a[j];a[j]=t;};
  const partition=(lo:number, up:number)=>{
    let i=lo, j=up-1;
    const pivot=a[up-1];
    for (;;) {
      while (less(a[++i],pivot)) if (i===up-1) throw new Error("invalid order function for sorting");
      while (less(pivot,a[--j])) if (j<i) throw new Error("invalid order function for sorting");
      if (j<i) {swap(up-1,i);return i;}
      swap(i,j);
    }
  };
  const aux=(lo:number, up:number)=>{
    while (lo<up) {
      if (less(a[up],a[lo])) swap(lo,up);
      if (up-lo===1) break;
      let p=Math.floor((lo+up)/2);
      if (less(a[p],a[lo])) swap(p,lo);
      else if (less(a[up],a[p])) swap(p,up);
      if (up-lo===2) break;
      swap(p,up-1);
      p=partition(lo,up);
      if (p-lo<up-p) {aux(lo,p-1);lo=p+1;}
      else {aux(p+1,up);up=p-1;}
    }
  };
  aux(0,a.length-1);
  return a;
}

/**
 * Chọn người hành động kế tiếp theo luật game. `now` là thời điểm lượt trước (0 khi mở trận); `attacker` là bên công
 * (vị trí xen kẽ đứng trước trong danh sách sắp xếp). `random` và `tie` giữ cho tương thích; game không dùng ngẫu nhiên ở đây.
 */
export function schedule<T extends Actor>(alive:T[], _random:()=>number=Math.random, _tie:"seeded"|"fixed"="seeded", openingSide?:0|1, now=0, attacker:0|1=openingSide??0) {
  if (!alive.length) return;
  const bySlot=(side:0|1)=>alive.filter(actor=>(actor.side??0)===side).sort((l,r)=>(l.slot??0)-(r.slot??0));
  const first=bySlot(attacker), second=bySlot((1-attacker) as 0|1);
  const list:T[]=[];
  for (let i=0;i<Math.max(first.length,second.length);i++) {
    if (first[i]) list.push(first[i]);
    if (second[i]) list.push(second[i]);
  }
  const clock=new Map(list.map(actor=>[actor,clockOf(actor,now,attacker)]));
  luaSort(list,(l,r)=>clock.get(l)!.next<clock.get(r)!.next);
  const actor=list[0], own=clock.get(actor)!;
  const time=Math.floor(own.next>now?own.next:now);
  const tied=list.filter(other=>clock.get(other)!.next===own.next);
  const openingTie=openingSide!==undefined&&tied.some(other=>other.side!==actor.side);
  // toNextActionTime rồi preAction: AP=0, setTime(time).
  own.last=time;
  actor.gauge=0;
  setTime(actor,own,time,attacker);
  return {actor,elapsed:time-now,time,openingTie};
}
