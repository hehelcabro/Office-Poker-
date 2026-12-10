'use strict';

const profiles = {
  Beginner: { samples: 22, noise: .28, value: .22, bluff: .025, discipline: 0 },
  Regular:  { samples: 72, noise: .10, value: .15, bluff: .04, discipline: .35 },
  Expert:   { samples: 280, noise: .018, value: .09, bluff: .065, discipline: 1 }
};

// Prime products identify five-card rank multisets independently of card order.
const primes = [2,3,5,7,11,13,17,19,23,29,31,37,41];
const prime = Array.from({length:52}, (_,c)=>primes[c%13]);
const suit = Array.from({length:52}, (_,c)=>c/13|0);
const ranks = [new Map(),new Map()];
function pack(category, kickers) {
  let n = category;
  for(let i=0;i<5;i++) n = 15*n+(kickers[i]||0);
  return n;
}
function catalog(cards=[], product=1, first=0) {
  if(cards.length<5) {
    for(let i=first;i<13;i++) catalog([...cards,i+2],product*primes[i],i);
    return;
  }
  const counts=new Map();
  for(const r of cards) counts.set(r,(counts.get(r)||0)+1);
  const order=[...counts.keys()].sort((a,b)=>counts.get(b)-counts.get(a)||b-a);
  const [a,b]=order, count=counts.get(a);
  if(count===5)return;
  const straight=order.length===5 && (order[0]-order[4]===4?order[0]:order.join(',')==='14,5,4,3,2'?5:0);
  const category=count===4?7:count===3&&counts.get(b)===2?6:straight?4:count===3?3:count===2&&counts.get(b)===2?2:count===2?1:0;
  ranks[0].set(product,pack(category,straight?[straight]:order));
  if(order.length===5) ranks[1].set(product,pack(straight?8:5,straight?[straight]:order));
}
catalog();

function combinations(cards,size) {
  const result=[];
  function visit(start,left,product,flushSuit) {
    if(!left){result.push({product,suit:flushSuit});return}
    for(let i=start;i<=cards.length-left;i++){
      const s=suit[cards[i]];
      visit(i+1,left-1,product*prime[cards[i]],flushSuit===-2||flushSuit===s?s:-1);
    }
  }
  visit(0,size,1,-2);
  return result;
}
function bestPair(pairs,triples) {
  let best=0;
  for(const p of pairs)for(const t of triples){
    const flush=p.suit>=0&&p.suit===t.suit;
    const score=ranks[Number(flush)].get(p.product*t.product);
    if(score>best)best=score;
  }
  return best;
}
function strength(hole,board,triples,pairs) {
  if(hole.length===4)return bestPair(pairs,triples);
  let best=0;
  for(const c of combinations(hole.concat(board),5)){
    best=Math.max(best,ranks[Number(c.suit>=0)].get(c.product));
  }
  return best;
}

// Use the same hypothetical opponent holdings on both boards. Unknown cards
// are sampled without replacement, independently of the table's shuffled deck.
function estimate(v,profile,rng) {
  const boards=v.dual?[v.board,v.second]:[v.board];
  const seen=new Set([...v.hole,...boards.flat()]);
  const pool=Array.from({length:52},(_,i)=>i).filter(c=>!seen.has(c));
  const ownPairs=combinations(v.hole,2);
  const staticBoards=boards.map(b=>b.length===5?combinations(b,3):null);
  let total=0,weights=0;
  const trials=Math.max(20,Math.round(profile.samples/Math.sqrt(v.live-1)));
  for(let t=0;t<trials;t++){
    let n=pool.length;
    function take(){const i=Math.floor(rng()*n);const c=pool[i];pool[i]=pool[--n];pool[n]=c;return c}
    const villains=Array.from({length:v.live-1},()=>{
      const hole=Array.from({length:v.hole.length},take);
      return {hole,pairs:combinations(hole,2)};
    });
    let weight=1;
    // A bettor who rarely raises gets more credit for made hands. For an
    // habitual aggressor keep the sampled range close to all possible hands.
    if(v.call&&v.aggressor>=0&&profile.discipline&&v.board.length>=3){
      const bettor=villains[v.aggressor];
      let quality=0;
      for(const board of boards){
        const made=strength(bettor.hole,board,combinations(board,3),bettor.pairs);
        quality=Math.max(quality,Math.min(1,Math.floor(made/15**5)/(v.hole.length===4?4:3)));
      }
      weight+=profile.discipline*(1-v.frequency)*(quality-.35)*2;
    }
    let share=0;
    for(let i=0;i<boards.length;i++){
      const board=boards[i].slice();
      while(board.length<5)board.push(take());
      const triples=staticBoards[i]||combinations(board,3);
      const hero=strength(v.hole,board,triples,ownPairs);
      let ties=1,lost=false;
      for(const opp of villains){
        const score=strength(opp.hole,board,triples,opp.pairs);
        if(score>hero){lost=true;break}
        if(score===hero)ties++;
      }
      if(!lost)share+=1/ties;
    }
    total+=weight*share/boards.length;weights+=weight;
  }
  return total/weights;
}
function decide(v,rng=Math.random){
  const profile=profiles[v.level]||profiles.Regular;
  const equity=estimate(v,profile,rng)+(rng()-.5)*profile.noise;
  const odds=v.call/Math.max(1,v.eligiblePot+v.call);
  const fair=1/v.live;
  const pressure=v.frequency>.55&&v.observed>=4;
  // Future calls cost chips. On the river or when all-in, equity realizes fully.
  const futureCost=v.board.length<5&&v.call<v.stack ? .035*(1-equity):0;
  if(v.call&&equity<odds+futureCost+(1-profile.discipline)*.035)return {type:'fold'};
  const value=equity>fair+profile.value && equity>odds+.12;
  const steal=!v.call&&v.live===2&&!pressure&&rng()<profile.bluff;
  if(v.canRaise&&(steal||value&&rng()<.66+.25*profile.discipline)){
    const fraction=value&&equity>fair+.20?.92:.58;
    const size=Math.round(v.bet+(v.pot+v.call)*fraction);
    return {type:'raise',amount:Math.min(v.max,Math.max(v.min,size))};
  }
  return {type:'call'};
}
module.exports={decide,profiles};

