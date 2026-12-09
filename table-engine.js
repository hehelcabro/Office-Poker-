

const rank=c=>c%13+2, suit=c=>Math.floor(c/13);
function score(cards){
 const counts=Array(15).fill(0), suits=[[],[],[],[]];
 for(const c of cards){counts[rank(c)]++;suits[suit(c)].push(rank(c))}
 const ranks=Array.from({length:13},(_,i)=>14-i).filter(r=>counts[r]);
 const ordered=ranks.slice().sort((a,b)=>counts[b]-counts[a]||b-a);
 function straight(rs){const set=new Set(rs);if(set.has(14))set.add(1);for(let hi=14;hi>=5;hi--)if([0,1,2,3,4].every(k=>set.has(hi-k)))return hi;return 0}
 function pack(t,rs){return Array.from({length:5},(_,i)=>rs[i]||0).reduce((n,r)=>n*15+r,t)}
 const flush=suits.find(rs=>rs.length>=5);
 if(flush&&straight(flush))return pack(8,[straight(flush)]);
 const [a,b]=ordered;
 if(counts[a]===4)return pack(7,[a,...ranks.filter(r=>r!==a).slice(0,1)]);
 if(counts[a]===3&&counts[b]>=2)return pack(6,[a,b]);
 if(flush)return pack(5,flush.sort((a,b)=>b-a).slice(0,5));
 if(straight(ranks))return pack(4,[straight(ranks)]);
 if(counts[a]===3)return pack(3,[a,...ranks.filter(r=>r!==a).slice(0,2)]);
 if(counts[a]===2&&counts[b]===2)return pack(2,[a,b,ranks.find(r=>r!==a&&r!==b)]);
 if(counts[a]===2)return pack(1,[a,...ranks.filter(r=>r!==a).slice(0,3)]);
 return pack(0,ranks.slice(0,5));
}
function evaluate(hole,community){
 if(hole.length===2)return score([...hole,...community]);
 let best=0;
 for(let a=0;a<hole.length;a++)for(let b=a+1;b<hole.length;b++)
  for(let i=0;i<community.length;i++)for(let j=i+1;j<community.length;j++)for(let k=j+1;k<community.length;k++)
   best=Math.max(best,score([hole[a],hole[b],community[i],community[j],community[k]]));
 return best;
}
function decide(v){
 const unseen=Array.from({length:52},(_,i)=>i).filter(c=>!v.hole.includes(c)&&!v.board.includes(c)&&!v.second.includes(c));
 let equity=0;
 for(let trial=0;trial<(v.hole.length===4?24:120);trial++){
  const deck=unseen.slice();function sample(){const j=Math.floor(Math.random()*deck.length),c=deck[j];deck[j]=deck.at(-1);deck.pop();return c}
  const board=(v.dual&&trial%2?v.second:v.board).slice();while(board.length<5)board.push(sample());
  const own=evaluate(v.hole,board);let ties=1,beat=false;
  for(let k=1;k<v.live;k++){const other=evaluate(Array.from({length:v.hole.length},sample),board);if(other>own)beat=true;if(other===own)ties++}
  if(!beat)equity+=1/ties;
 }
 equity=equity/(v.hole.length===4?24:120)+(Math.random()-.5)*.12+v.bias;
 const odds=v.call/(v.pot+v.call||1);
 if(v.call&&equity<odds+.045&&Math.random()>.09)return {type:'fold'};
 const bluff=Math.random()<.045&&v.call===0;
 if(v.canRaise&&(bluff||equity>1/v.live+.23&&Math.random()<.7)){
  const target=Math.max(v.min,v.bet+Math.round(v.pot*(.35+Math.random()*.35)/50)*50);
  if(target<=v.max||equity>.66)return {type:'raise',amount:Math.min(target,v.max)};
 }
 return {type:'call'};
}
const botSource="const rank=c=>c%13+2, suit=c=>Math.floor(c/13);\nfunction score(cards){\n const counts=Array(15).fill(0), suits=[[],[],[],[]];\n for(const c of cards){counts[rank(c)]++;suits[suit(c)].push(rank(c))}\n const ranks=Array.from({length:13},(_,i)=>14-i).filter(r=>counts[r]);\n const ordered=ranks.slice().sort((a,b)=>counts[b]-counts[a]||b-a);\n function straight(rs){const set=new Set(rs);if(set.has(14))set.add(1);for(let hi=14;hi>=5;hi--)if([0,1,2,3,4].every(k=>set.has(hi-k)))return hi;return 0}\n function pack(t,rs){return Array.from({length:5},(_,i)=>rs[i]||0).reduce((n,r)=>n*15+r,t)}\n const flush=suits.find(rs=>rs.length>=5);\n if(flush&&straight(flush))return pack(8,[straight(flush)]);\n const [a,b]=ordered;\n if(counts[a]===4)return pack(7,[a,...ranks.filter(r=>r!==a).slice(0,1)]);\n if(counts[a]===3&&counts[b]>=2)return pack(6,[a,b]);\n if(flush)return pack(5,flush.sort((a,b)=>b-a).slice(0,5));\n if(straight(ranks))return pack(4,[straight(ranks)]);\n if(counts[a]===3)return pack(3,[a,...ranks.filter(r=>r!==a).slice(0,2)]);\n if(counts[a]===2&&counts[b]===2)return pack(2,[a,b,ranks.find(r=>r!==a&&r!==b)]);\n if(counts[a]===2)return pack(1,[a,...ranks.filter(r=>r!==a).slice(0,3)]);\n return pack(0,ranks.slice(0,5));\n}\nfunction evaluate(hole,community){\n if(hole.length===2)return score([...hole,...community]);\n let best=0;\n for(let a=0;a<hole.length;a++)for(let b=a+1;b<hole.length;b++)\n  for(let i=0;i<community.length;i++)for(let j=i+1;j<community.length;j++)for(let k=j+1;k<community.length;k++)\n   best=Math.max(best,score([hole[a],hole[b],community[i],community[j],community[k]]));\n return best;\n}\nfunction decide(v){\n const unseen=Array.from({length:52},(_,i)=>i).filter(c=>!v.hole.includes(c)&&!v.board.includes(c)&&!v.second.includes(c));\n let equity=0;\n for(let trial=0;trial<(v.hole.length===4?24:120);trial++){\n  const deck=unseen.slice();function sample(){const j=Math.floor(Math.random()*deck.length),c=deck[j];deck[j]=deck.at(-1);deck.pop();return c}\n  const board=(v.dual&&trial%2?v.second:v.board).slice();while(board.length<5)board.push(sample());\n  const own=evaluate(v.hole,board);let ties=1,beat=false;\n  for(let k=1;k<v.live;k++){const other=evaluate(Array.from({length:v.hole.length},sample),board);if(other>own)beat=true;if(other===own)ties++}\n  if(!beat)equity+=1/ties;\n }\n equity=equity/(v.hole.length===4?24:120)+(Math.random()-.5)*.12+v.bias;\n const odds=v.call/(v.pot+v.call||1);\n if(v.call&&equity<odds+.045&&Math.random()>.09)return {type:'fold'};\n const bluff=Math.random()<.045&&v.call===0;\n if(v.canRaise&&(bluff||equity>1/v.live+.23&&Math.random()<.7)){\n  const target=Math.max(v.min,v.bet+Math.round(v.pot*(.35+Math.random()*.35)/50)*50);\n  if(target<=v.max||equity>.66)return {type:'raise',amount:Math.min(target,v.max)};\n }\n return {type:'call'};\n}\n\nonmessage=e=>postMessage(decide(e.data));";
const names=seatNames.slice(0,settings.seats), chip=n=>n.toLocaleString('en-US');
let seats,deck,board,dealer,actor,street,bet,minRaise,hand,finished,log,exposed,worker,token=0,lastPot=0;
function next(i,test){for(let k=1;k<=seats.length;k++){const j=(i+k)%seats.length;if(test(seats[j]))return j}return -1}
const live=()=>seats.filter(p=>!p.fold),acting=()=>live().filter(p=>p.stack>0),pot=()=>seats.reduce((n,p)=>n+p.total,0);
let actionTape=[],handRecap=null;
let chipSequence=0,chipEvents=[];
function transfer(from,to,amount){
 if(amount>0)chipEvents.push({id:++chipSequence,from,to,amount});
}
function collectBets(){
 for(const p of seats)transfer('bet'+p.i,'pot',p.invest);
}
function pay(p,n,round=true){n=Math.min(n,p.stack);transfer('seat'+p.i,round?'bet'+p.i:'pot',n);p.stack-=n;p.total+=n;if(round)p.invest+=n}
let reads=Array(names.length).fill(0),lastRaiser=-1,summary='';
const tournamentHands=[];
function cardText(c){return ['2','3','4','5','6','7','8','9','10','J','Q','K','A'][rank(c)-2]+['♠','♥','♣','♦'][suit(c)]}
function recordHand(cancelled=false){
 if(!hand||(!finished&&!cancelled))return;
 tournamentHands[hand-1]={
   number:hand,game:(plo?'PLO':'Hold’em')+(dual?' · Double board':'')+(bomb?' · Bomb pot':'')+(bounty?' · Seven-deuce':''),
   dealer:names[dealer],pot:cancelled?pot():lastPot,
   outcome:cancelled?'Canceled by host · all contributions refunded':summary,
   boards:(dual?[board,second]:[board]).map(cards=>cards.map(cardText)),
   actions:log.slice(),players:seats.filter(p=>p.hole.length).map(p=>({
    name:p.name,role:p.role,stack:p.stack+(cancelled?p.total:0),
    shown:p.disclosure==='shown'?p.hole.map(cardText):[]
   }))
 };
}
function archivedHand(number){
 if(finished&&!ended)recordHand();
 const total=tournamentHands.length;
 const index=Number.isSafeInteger(number)?Math.max(1,Math.min(total,number)):total;
 return {total,entry:total?tournamentHands[index-1]:null};
}
function start(){
 tournamentHands.length=0;
 reads=Array(names.length).fill(0);
 token++;if(worker){worker.terminate();worker=null}
 seats=names.map((name,i)=>({name,stack:settings.stack,i}));dealer=names.length-1;hand=0;deal();
}
let plo=false,dual=false,bomb=false,bounty=false,second=[];
function deal(){
 if(hand&&finished)recordHand();
 analysisCache.clear();chipEvents=[];actionTape=[];handRecap=null;
 plo=$('variant').value==='PLO';dual=$('double').checked;bomb=$('bomb').checked&&(settings.training||Math.random()<.1);bounty=$('seven').checked&&!plo;second=[];
 stopClock();
 summary='';lastRaiser=-1;reads=reads.map(value=>value*.86);
 hand++;dealer=next(dealer,p=>p.stack>0);finished=false;exposed=false;lastPot=0;board=[];street=0;bet=settings.bb;minRaise=settings.bb;log=[];
 deck=Array.from({length:52},(_,i)=>i);for(let i=51;i>0;i--){const j=randomIndex(i+1);[deck[i],deck[j]]=[deck[j],deck[i]]}
 for(const p of seats){Object.assign(p,{fold:!p.stack,disclosure:"private",pressure:false,hole:[],invest:0,total:0,at:null,role:p.i===dealer?'D':'',action:p.stack?'':'Out'});if(!p.fold){const post=Math.min(p.stack,bomb?2*settings.bb:settings.ante);pay(p,post,false);if(post)actionTape.push({street:bomb?1:0,i:p.i,text:(bomb?'Bomb ante ':'Ante ')+chip(post)});p.hole=Array.from({length:plo?4:2},()=>deck.pop())}}
 if(bomb){street=1;bet=0;board.push(...drawStreet(deck,1));if(dual)second.push(...drawStreet(deck,1));log.push('Bomb pot · '+chip(2*settings.bb)+' per seat · action starts on flop');advance(dealer);return}
 const sb=live().length===2?dealer:next(dealer,p=>!p.fold),bb=next(sb,p=>!p.fold);
 for(const [i,n,label] of [[sb,settings.sb,'SB'],[bb,settings.bb,'BB']]){pay(seats[i],n);actionTape.push({street:0,i,text:label+' '+chip(seats[i].invest)});seats[i].role=(seats[i].role+' '+label).trim()}
 log.push('Antes posted. '+names[sb]+' posts '+chip(seats[sb].invest)+' and '+names[bb]+' posts '+chip(seats[bb].invest)+'.');advance(bb);
}
function options(i){
 const p=seats[i],others=live().filter(q=>q!==p),max=Math.min(p.stack+p.invest,plo?bet+pot()+Math.max(0,bet-p.invest):Infinity);
 return {call:Math.min(p.stack,Math.max(0,bet-p.invest)),min:bet+minRaise,max,
 canRaise:max>bet&&others.some(q=>q.stack>0)&&(p.at===null||bet-p.at>=minRaise)};
}
function drawStreet(pack,number){
 pack.pop(); // Burn before each community street.
 return pack.splice(-(number===1?3:1));
}
function rabbitCards(which=0){
 const preview=deck.slice(),cards=[];
 for(let number=street+1;number<=3;number++){const first=drawStreet(preview,number),other=dual?drawStreet(preview,number):[];cards.push(...(which?other:first))}
 return cards;
}
function advance(from){
 if(live().length===1)return settle(false);
 const available=acting();const needs=p=>!p.fold&&p.stack>0&&(p.invest<bet||p.at===null&&available.length>1);
 actor=next(from,needs);
 if(actor>=0){armTurn();render();schedule();return}
 if(street===3)return settle(true);
 collectBets();street++;board.push(...drawStreet(deck,street));if(dual)second.push(...drawStreet(deck,street));bet=0;minRaise=settings.bb;
 for(const p of seats){p.invest=0;p.at=null;if(!p.fold)p.action=p.stack?'':'All-in'}
 log.push(['','Flop','Turn','River'][street]+' · '+board.map(cardText).join(' ')+(dual?' / '+second.map(cardText).join(' '):''));advance(dealer);
}
let turnTimer=null,deadline=0;
function armTurn(duration=60000){
 if(settings.training&&humans.has(actor)){deadline=Infinity;return}
 clearTimeout(turnTimer);
 const expectedActor=actor,expectedHand=hand,expectedDeadline=Date.now()+duration;
 deadline=expectedDeadline;
 turnTimer=setTimeout(()=>{
  if(!finished&&actor===expectedActor&&hand===expectedHand&&deadline===expectedDeadline)expireTurn();
 },duration);
}
function expireTurn(){
 const i=actor;
 log.push(names[i]+' used the full minute.');
 move(i,{type:options(i).call===0?'call':'fold'});
}
function move(i,choice){
 if(finished||i!==actor)return;
 const p=seats[i],o=options(i);
 const lesson=settings.training&&i===0?trainingLesson(i):null;
 if(choice.type==='fold'){p.fold=true;p.action='Fold'}
 else if(choice.type==='raise'&&o.canRaise&&Number.isSafeInteger(choice.amount)&&choice.amount>bet&&choice.amount<=o.max&&(choice.amount>=o.min||choice.amount===o.max)){
  p.pressure=true;lastRaiser=i;const increase=choice.amount-bet;pay(p,choice.amount-p.invest);bet=choice.amount;if(increase>=minRaise)minRaise=increase;
  p.action=(p.stack?'Raise to ':'All-in to ')+chip(bet);
 }else if(choice.type==='call'){pay(p,o.call);p.action=o.call?(p.stack?'Call ':'All-in ')+chip(o.call):'Check'}else return;
 if(lesson){
 const chosen=choice.type==='raise'?lesson.aggro+' to '+chip(choice.amount):choice.type==='fold'?'Fold':lesson.passive;
 let feedback=choice.type===lesson.preferred?'You chose the recommended line. '+lesson.why:'The coach preferred '+lesson.pick+'. '+lesson.why;
 if(choice.type==='raise'&&choice.amount!==lesson.target)feedback+=' Your total of '+chip(choice.amount)+' commits '+chip(choice.amount-lesson.invest)+' additional chips. '+(choice.amount>lesson.target?'This puts more pressure on opponents but can narrow calls to stronger hands.':'This offers opponents a better price and may keep weaker hands involved.');
 lastReview={id:++reviewSequence,chosen,feedback,chosenReason:lesson.comparisons[choice.type],lesson};
 }
 clearTimeout(turnTimer);deadline=0;p.at=bet;actionTape.push({street,i,text:p.action});log.push(p.name+' · '+p.action);advance(i);
}
const categories=['High card','One pair','Two pair','Three of a kind','Straight','Flush','Full house','Four of a kind','Straight flush'];
function settle(show){
 collectBets();finished=true;actor=-1;exposed=show;lastPot=pot();const levels=[...new Set(seats.map(p=>p.total).filter(Boolean))].sort((a,b)=>a-b);
 const mustShow=new Set();const allInShow=show&&live().some(p=>p.stack===0);const potWinners=new Set();let prev=0;const gains=seats.map(()=>0),returns=seats.map(()=>0);
 for(const level of levels){
  const contributors=seats.filter(p=>p.total>=level),amount=(level-prev)*contributors.length;prev=level;
  const eligible=contributors.filter(p=>!p.fold);
  if(contributors.length===1){returns[contributors[0].i]+=amount;gains[contributors[0].i]+=amount;log.push(chip(amount)+' uncalled chips returned to '+contributors[0].name+'.');continue}
  const contenders=eligible.length?eligible:live();
  const boards=dual&&show?[board,second]:[board];
  boards.forEach((community,index)=>{
   const share=boards.length===1?amount:index===0?Math.ceil(amount/2):Math.floor(amount/2);
   if(!share)return;
   const values=contenders.map(p=>show?evaluate(p.hole,community):0),high=Math.max(...values);
   const winners=contenders.filter((p,i)=>values[i]===high).sort((a,b)=>(a.i-dealer+seats.length-1)%seats.length-(b.i-dealer+seats.length-1)%seats.length);
   winners.forEach((p,k)=>{potWinners.add(p.i);if(show)mustShow.add(p.i);gains[p.i]+=Math.floor(share/winners.length)+(k<share%winners.length?1:0)});
   if(show)log.push((dual?'Board '+(index?'B':'A')+' · ':'')+winners.map(p=>p.name).join(' & ')+' · '+categories[Math.floor(high/15**5)]+' · '+chip(share));
  });
 }
 handRecap=[...potWinners].map(i=>({seat:i,name:names[i],amount:gains[i]-returns[i]}));
 const result=[];seats.forEach((p,i)=>{transfer('pot','seat'+i,gains[i]);p.stack+=gains[i];if(gains[i])result.push(p.name+' receives '+chip(gains[i])+(mustShow.has(i)&&!dual?' · '+categories[Math.floor(evaluate(p.hole,board)/15**5)]:'') )});
 if(bounty&&potWinners.size===1){
 const w=seats[[...potWinners][0]],ranks=w.hole.map(rank);
 if(ranks.includes(7)&&ranks.includes(2)&&suit(w.hole[0])!==suit(w.hole[1])){
 let bonus=0;for(const p of seats)if(p!==w&&p.hole.length){const fee=Math.min(200,p.stack);transfer('seat'+p.i,'seat'+w.i,fee);p.stack-=fee;bonus+=fee}
 w.stack+=bonus;mustShow.add(w.i);result.push(w.name+' shows 7–2 offsuit for '+chip(bonus)+' bounty');
 }}
 summary=result.join(' / ');log.push(summary);
 for(const p of seats){
   if(!p.hole.length)continue;
   if(mustShow.has(p.i)||(allInShow&&!p.fold)){reveal(p,'Tabled');continue}
   if(humans.has(p.i))continue;
   const strength=publicStrength(p);
   const future=p.stack>0&&seats[0].stack>0&&seats.filter(q=>q.stack>0).length>1;
   const advertiseBluff=!p.fold&&p.pressure&&strength<0&&reads[p.i]<.045;
   const advertiseStrength=!p.fold&&p.pressure&&strength>0&&reads[p.i]>-.045;
   if(future&&(advertiseBluff||advertiseStrength)&&Math.random()<(advertiseBluff?.72:.48))reveal(p,'Shows');
   else muck(p);
 }
 render();beginClock();
}
let clockId=null;
function stopClock(){clearInterval(clockId);clockId=null;$('clock').hidden=true}
function tableOver(){return seats.filter(p=>p.stack>0).length===1||!seats.some(p=>humans.has(p.i)&&p.stack>0)}
function advanceDeal(){
 stopClock();
 if(!finished)return;
 for(const p of seats)if(humans.has(p.i)&&p.disclosure==='private'&&p.hole.length)muck(p);
 if(tableOver()||!seats.some(p=>humans.has(p.i)&&p.stack>0))render();else deal();
}
let betweenDeadline=0;
function beginClock(duration=5000){
 if(settings.training)return;
 stopClock();
 const optional=seats.some(p=>humans.has(p.i)&&p.disclosure==='private'&&p.hole.length);
 if(tableOver()&&!optional)return;
 const deadline=Date.now()+duration;betweenDeadline=deadline;
 function tick(){
 const remaining=Math.ceil((deadline-Date.now())/1000);
 if(remaining<=0){advanceDeal();return}
 $('clock').hidden=false;
 $('clock').textContent=(optional?'Auto-muck':'Next deal')+' in '+remaining+'s';
 }
 tick();clockId=setInterval(tick,100);
}
function publicStrength(p){
 const [a,b]=p.hole.map(rank);
 if(board.length<3)return a===b||Math.min(a,b)>=11?1:Math.max(a,b)<=11?-1:0;
 const tier=Math.floor(evaluate(p.hole,board)/15**5);
 return tier>=2?1:tier===0?-1:0;
}
function reveal(p,label){
 if(p.disclosure!=='private')return;
 p.disclosure='shown';exposed=true;p.action=label+' hand';
 const cards=p.hole.map(c=>(['2','3','4','5','6','7','8','9','10','J','Q','K','A'][rank(c)-2])+' of '+suitNames[suit(c)]).join(' and ');
 log.push(p.name+' · '+label+' '+cards+'.');
 if(p.pressure){const signal=publicStrength(p);reads[p.i]=Math.max(-.08,Math.min(.08,reads[p.i]-signal*.04))}
}
function muck(p){
 if(p.disclosure!=='private')return;
 p.disclosure='mucked';p.action='Mucked';log.push(p.name+' · Mucks face down.');
}
function schedule(){
 if(paused||ended)return;
 if(actor<0||humans.has(actor))return;const id=++token,i=actor,p=seats[i],o=options(i);
 const view={hole:p.hole.slice(),board:board.slice(),second:second.slice(),dual,live:live().length,pot:pot(),bet,...o,bias:[0,.025,-.025,0][i%4]+(lastRaiser>=0&&lastRaiser!==i&&!seats[lastRaiser].fold?reads[lastRaiser]:0)};
 setTimeout(()=>{
 if(id!==token||finished||humans.has(i)||actor!==i)return;
 const fallback=()=>{if(id===token&&!finished&&actor===i)move(i,decide(view))};
 fallback();
 },settings.training?1600:900);
}


const $=id=>document.getElementById(id);
const paths=['M20 3C16 10 3 16 3 25c0 8 10 10 15 2-1 5-3 8-6 11h16c-3-3-5-6-6-11 5 8 15 6 15-2C37 16 24 10 20 3Z','M20 36C13 30 2 22 2 13 2 3 15 0 20 10 25 0 38 3 38 13c0 9-11 17-18 23Z','M20 2c-9 0-12 10-6 15C3 12-2 25 6 30c5 4 10 1 13-3-1 5-4 9-7 11h16c-3-2-6-6-7-11 3 4 8 7 13 3 8-5 3-18-8-13 6-5 3-15-6-15Z','M20 1 36 20 20 39 4 20Z'];
const suitNames=['spades','hearts','clubs','diamonds'],inks=['#20242a','#bc183b','#007044','#125abd'], faceTints=['#f3f1eb','#fff0ef','#eaf9ed','#edf5ff'];
function card(c){
 if(c===undefined)return "<svg class=\"back royalBack\" role=\"img\" aria-label=\"Face-down Kingpost Casino card\" viewBox=\"0 0 76 100\"><rect width=\"76\" height=\"100\" rx=\"6\" fill=\"#15362e\"/><g fill=\"none\" stroke=\"#c5a464\"><rect x=\"3\" y=\"3\" width=\"70\" height=\"94\" rx=\"4\"/><rect x=\"6\" y=\"6\" width=\"64\" height=\"88\" rx=\"2\"/><path d=\"M12 24V12h12m28 0h12v12M12 76v12h12m28 0h12V76M38 9l20 22-20 23-20-23Z\"/></g><svg x=\"19\" y=\"18\" width=\"38\" height=\"38\" viewBox=\"0 0 100 100\" aria-hidden=\"true\"><circle cx=\"50\" cy=\"50\" r=\"48\" fill=\"#fff\"/><g fill=\"#171821\"><path d=\"M26 23l12 8 5-4-3-2 10-9 10 9-3 2 5 4 12-8v16H26z\"/><path d=\"M26 43h10v14h8l15-14h15L54 62l21 17H59L44 65h-8v14H26z\"/></g></svg><text x=\"38\" y=\"70\" fill=\"#ffedc7\" font-family=\"Georgia,serif\" font-size=\"11\" text-anchor=\"middle\" letter-spacing=\".45\">Kingpost</text><text x=\"38\" y=\"81\" fill=\"#dec380\" font-size=\"7.5\" text-anchor=\"middle\" letter-spacing=\"1.8\">CASINO</text></svg>";
 const r=rank(c),s=suit(c),v=r===14?'A':r>10?'JQK'[r-11]:r,ink=inks[s];
 const pip=(x,y,k)=>'<path transform="translate('+x+' '+y+') scale('+k+')" fill="'+ink+'" d="'+paths[s]+'"/>';
 const corner='<path d="M4 5h20v2H6v19H4Z" fill="'+ink+'"/><text x="7" y="20" fill="'+ink+'" font-family="Georgia" font-size="19" font-weight="bold">'+v+'</text>'+pip(7,23,.23);
 let art='';
 if(r>=11){art='<path d="M38 18 58 49 38 81 18 49Z" fill="#ebd9ac" stroke="#b6924c"/><ellipse cx="38" cy="50" rx="14" ry="21" fill="#fff9e8"/>'+pip(25,37,.65);
 if(r!==14)art+='<path d="m28 37-2-9 7 4 5-8 5 8 7-4-2 9Z" fill="#a47b34"/>';
 }else{
 const rows=[[],[],[1,1],[1,1,1],[2,2],[2,1,2],[2,2,2],[2,1,2,2],[2,1,2,1,2],[2,2,1,2,2],[2,1,2,2,1,2]][r];
 rows.forEach((n,i)=>{for(const x of n===1?[38]:[28,48])art+=pip(x-5.5,26+i*43/(rows.length-1),.275)});
 }
 return '<svg class="face" role="img" aria-label="'+v+' of '+suitNames[s]+'" viewBox="0 0 76 100"><rect width="76" height="100" rx="6" fill="'+faceTints[s]+'"/><path d="M5 1h66M5 99h66" stroke="'+ink+'" stroke-width="3"/><rect x="3" y="3" width="70" height="94" rx="4" stroke="#c09c58" fill="none"/><path d="M24 7h29l4 4h9v11M52 93H23l-4-4h-9V78" fill="none" stroke="#d0ad70"/>'+corner+art+'<g transform="rotate(180 38 50)">'+corner+'</g></svg>';
}
function chipStacks(amount){
 let left=amount;
 const piles=[[1000,'#685284'],[500,'#385b98'],[100,'#b14f48'],[25,'#41846c'],[5,'#b58a51'],[1,'#90918a']].map(([value,color])=>{
 const qty=Math.floor(left/value);left%=value;if(!qty)return '';
 const layers=Array.from({length:Math.min(6,qty)},(_,i)=>'<i class="disc" style="bottom:'+i*2.5+'px"></i>').join('');
 return '<span class="pile" title="'+qty+' × '+value+'" style="--ink:'+color+'">'+layers+'</span>';
 });
 return '<span class="pileBox">'+piles.join('')+'</span>';
}

function portrait(i){
 const skin=['#c68b65','#8d523c','#e9b799','#a96749'][i];
 const jacket=['#386d65','#975676','#436480','#965b41'][i];
 const hairstyles=[
 '<path d="M16 29q-4-17 9-20 10-8 20 0 10 0 7 16l-8-7-9 3-9-2-6 12Z" fill="#392e29"/>',
 '<path d="M14 39Q5 16 19 12q1-10 14-9 12-4 17 8 13 5 7 22l-4 12-6-4 1-18-9-7-18 9-1 18Z" fill="#282029"/>',
 '<path d="M12 24l7-13q18-10 30 1l3 10 7 2-1 4-44-1Z" fill="#4e6669"/><path d="M17 22q15-6 35 0l6 3q-24-1-42 2Z" fill="#b39a75"/>',
 '<path d="M16 30Q8 9 26 8q11-10 20 1 12 4 7 20l-7-10q-12 1-18-5l-7 10-1 9Z" fill="#241f22"/>'
 ];
 const features=[
 '<path d="M23 41q9 6 19 0-2 10-10 10-7-1-9-10Z" fill="#604639"/>',
 '<circle cx="16" cy="39" r="3" fill="none" stroke="#efd184" stroke-width="2"/><path d="M28 41q6 5 12-1" stroke="#9c555b" fill="none" stroke-width="2"/>',
 '<path d="M20 28h11v7H20zm15 0h11v7H35zM31 30h4" fill="none" stroke="#343337" stroke-width="1.8"/><path d="M25 41q3-6 8-2 5-4 9 2-5 3-9 0-5 3-8 0Z" fill="#736056"/>',
 '<path d="m16 50 12-4 6 10 7-10 11 5-6 7-13 3-13-4Z" fill="#e9bd74"/><path d="m30 41 8-1" stroke="#65372e" stroke-linecap="round" stroke-width="2"/>'
 ];
 return '<svg class="portrait p'+i+'" aria-hidden="true" viewBox="0 0 66 66"><circle cx="33" cy="33" r="32" fill="#263938"/><circle cx="35" cy="30" r="23" fill="#475247"/><g class="breathing"><path d="M2 67q2-15 22-19l9 3 10-3q18 4 21 19" fill="'+jacket+'"/><path d="m25 47 8 9 8-9" fill="#f4e0be"/><path d="M27 40h12v9l-6 5-6-5Z" fill="'+skin+'"/><ellipse cx="33" cy="29" rx="16" ry="19" fill="'+skin+'"/>'+hairstyles[i]+'<g class="eyes" fill="#302523"><ellipse cx="26" cy="31" rx="1.8" ry="2"/><ellipse cx="40" cy="31" rx="1.8" ry="2"/></g><path d="m33 32-2 5 4 0" fill="none" stroke="#704b3a" stroke-width="1.2"/>'+features[i]+'</g><circle cx="33" cy="33" r="31.6" fill="none" stroke="#c4a371" stroke-width="1.6"/></svg>';
}
function seatInfo(p){
 const action=p.action||(finished?'Hand complete':p.stack?'Waiting':'All-in');
 return '<div class="identity">'+portrait(p.i%4)+'<div><b>'+p.name+'</b><small>'+p.role.split(' ').filter(Boolean).map(x=>'<span class="roleChip">'+({D:'Dealer',SB:'SB',BB:'BB'}[x])+'</span>').join('')+'</small></div></div><div class="money">'+chipStacks(p.stack)+'<strong><small>Stack</small>'+chip(p.stack)+'</strong></div><p class="actionLabel">'+(actor===p.i?'To act · ':'')+action+'</p>'+(!finished&&p.invest?'<small>In front: '+chip(p.invest)+'</small>':'');
}
const analysisCache=new Map();
function bestFive(hole,community){
 if(community.length<3||!hole.length)return null;
 const key=hole.join(',')+'|'+community.join(',');
 if(analysisCache.has(key))return analysisCache.get(key);
 const pool=[...community,...hole];let best=-1,chosen=[],used=6;
 function choose(index,cards,privateCount){
  if(cards.length===5){
   if(hole.length===4&&privateCount!==2)return;
   const value=score(cards);
   if(value>best||(value===best&&privateCount<used)){best=value;chosen=cards.slice();used=privateCount}
   return;
  }
  for(let i=index;i<=pool.length-(5-cards.length);i++){
   cards.push(pool[i]);choose(i+1,cards,privateCount+Number(i>=community.length));cards.pop();
  }
 }
 choose(0,[],0);
 const tier=Math.floor(best/15**5),one=Math.floor(best/15**4)%15,two=Math.floor(best/15**3)%15;
 const ranks=['','','twos','threes','fours','fives','sixes','sevens','eights','nines','tens','jacks','queens','kings','aces'];
 const singular=['','','two','three','four','five','six','seven','eight','nine','ten','jack','queen','king','ace'];
 const caption=[singular[one]+' high','Pair of '+ranks[one],'Two pair · '+ranks[one]+' and '+ranks[two],'Three '+ranks[one],singular[one]+'-high straight',singular[one]+'-high flush','Full house · '+ranks[one]+' full of '+ranks[two],'Four '+ranks[one],singular[one]+'-high straight flush'][tier];
 const result={cards:chosen,label:caption.charAt(0).toUpperCase()+caption.slice(1)};
 analysisCache.set(key,result);return result;
}
function markedCard(c,a,b){
 const cls=(a?.cards.includes(c)?' usedA':'')+(b?.cards.includes(c)?' usedB':'');
 return cls?card(c).replace('class="face"','class="face'+cls+'"'):card(c);
}
function renderFor(viewer){
 const you=seats[viewer],visible=you.hole.length>0&&you.disclosure!=='mucked';
 const first=visible?bestFive(you.hole,board):null,other=visible&&dual?bestFive(you.hole,second):null;
 $('privateRank').textContent=first?(dual?'A · '+first.label+'   |   B · '+other.label:first.label):visible?'Your best five appears on the flop.':'';
 $('rankHint').textContent=first?(dual?'Gold marks Board A, blue marks Board B. Two outlines mean both.':'Gold outlines mark your best five.'):'';
 
 $('arena').classList.toggle('showdown',exposed);
 $('format').textContent=(plo?'Pot-limit Omaha':'No-limit Hold’em')+(dual?' · Double board':'')+(bomb?' · BOMB POT':'')+(bounty?' · 7–2 active':'');
 $('hand').textContent='HAND '+hand+'   /   '+['PREFLOP','FLOP','TURN','RIVER'][street];
 $('pot').textContent=chip(finished?lastPot:pot());
 const rabbit=finished&&live().length===1&&street<3?rabbitCards():[];
 $('board').innerHTML=Array.from({length:5},(_,i)=>i<board.length?markedCard(board[i],first,null):rabbit.length?'<span class="rabbit">'+card(rabbit[i-board.length])+'</span>':'<span class="slot"></span>').join('');
 $('boardLabel').textContent=dual?'Board A above · Board B below':'';
 const rabbitB=dual&&rabbit.length?rabbitCards(1):[];
 $('boardB').innerHTML=dual?Array.from({length:5},(_,i)=>i<second.length?markedCard(second[i],null,other):rabbitB.length?'<span class="rabbit">'+card(rabbitB[i-second.length])+'</span>':'<span class="slot"></span>').join(''):'';
 $('rabbitNote').hidden=!rabbit.length;
 $('rabbitNote').textContent=rabbit.length?'Rabbit runout · Dashed cards came after the pot was won.':'';

 $('opps').innerHTML=Array.from({length:seats.length-1},(_,k)=>seats[(viewer+1+k)%seats.length]).map(p=>'<section class="seat '+(p.fold?'fold ':'')+(actor===p.i?'active':'')+'">'+seatInfo(p)+'<div class="cards mini '+(p.disclosure==='shown'?'revealed':'')+'">'+p.hole.map(c=>card(p.disclosure==='shown'?c:undefined)).join('')+'</div></section>').join('');
 $('mine').innerHTML=you.hole.map(c=>markedCard(you.disclosure==='mucked'?undefined:c,first,other)).join('');$('heroInfo').innerHTML=seatInfo(you);
 $('hero').classList.toggle('active',actor===viewer);
 $('recent').textContent='Recent action: '+log.slice(finished?-3:-2,finished?-1:undefined).join('  /  ');
 const tournament=tableOver();
 $('msg').textContent=finished?summary+(tournament?((seats.filter(p=>p.stack>0).length===1?seats.find(p=>p.stack>0).name+' wins the table!':' · All human players are out.')):''):actor===viewer?'Your move':names[actor]+' is thinking…';
 $('actions').hidden=finished||actor!==viewer;const optional=finished&&you.hole.length>0&&you.disclosure==='private';$('disclose').hidden=!optional;$('next').hidden=!finished||!tournament||optional||viewer!==0;$('next').textContent=tournament?'New tournament':'Deal next hand';
 if(actor===viewer&&!finished){const o=options(viewer);$('all').textContent=plo&&o.max<you.invest+you.stack?'Pot':'All-in';$('betLabel').textContent=bet?'Raise to total':'Bet amount';$('limits').textContent=o.canRaise?'Enter '+chip(Math.min(o.min,o.max))+'–'+chip(o.max)+' · Enter to submit':'Raising unavailable';$('call').textContent=o.call?'Call '+chip(o.call):'Check';$('raise').disabled=$('amount').disabled=!o.canRaise;$('amount').min=Math.min(o.min,o.max);$('amount').max=o.max;$('amount').value=Math.min(o.min,o.max);$('raise').textContent=bet?'Raise to':'Bet';$('all').disabled=!o.canRaise&&o.call!==you.stack}
 $('history').textContent=log.join('\n');
}

let paused=false,ended=false,frozenMs=0;
function pauseTable(){
 if(paused||ended)return;
 frozenMs=finished?(clockId===null?0:Math.max(1,betweenDeadline-Date.now())):Math.max(1,deadline-Date.now());
 paused=true;token++;clearTimeout(turnTimer);stopClock();render();
}
function resumeTable(){
 if(!paused||ended)return;
 paused=false;
 if(finished){if(frozenMs)beginClock(frozenMs)}else{armTurn(frozenMs);schedule()}
 render();
}
function endTable(){
 if(ended)return;
 ended=true;token++;clearTimeout(turnTimer);stopClock();
 const refunded=!finished;
 recordHand(refunded);
 if(refunded)for(const seat of seats){seat.stack+=seat.total;seat.total=0;seat.invest=0}
 finished=true;actor=-1;render();
 return {refunded,standings:seats.map(p=>({name:p.name,chips:p.stack})).sort((a,b)=>b.chips-a.chips)};
}
function render(){revision++}
let revision=0;
let cachedLesson=null,lessonRevision=-1,lastReview=null,reviewSequence=0;
function trainingLesson(viewer){
 if(!settings.training||viewer!==0||actor!==viewer||finished||paused)return null;
 if(lessonRevision===revision)return cachedLesson;
 const hero=seats[viewer],o=options(viewer),boards=dual?[board,second]:[board];
 const unknown=Array.from({length:52},(_,c)=>c).filter(c=>!hero.hole.includes(c)&&!board.includes(c)&&!second.includes(c));
 const trials=plo?40:160,shares=boards.map(()=>0);
 for(let trial=0;trial<trials;trial++){
  const pool=unknown.slice();
  function take(){const i=Math.floor(Math.random()*pool.length),card=pool[i];pool[i]=pool.at(-1);pool.pop();return card}
  const rivals=Array.from({length:live().length-1},()=>Array.from({length:hero.hole.length},take));
  boards.forEach((visible,i)=>{
   const run=visible.slice();while(run.length<5)run.push(take());
   const mine=evaluate(hero.hole,run);let ties=1;
   for(const rival of rivals){const score=evaluate(rival,run);if(score>mine)return;if(score===mine)ties++}
   shares[i]+=1/ties;
  });
 }
 const equity=shares.reduce((n,x)=>n+x,0)/(boards.length*trials);
 const eligiblePot=seats.reduce((sum,p)=>sum+Math.min(p.total,hero.total+o.call),0);
 const price=o.call/(eligiblePot+o.call||1);
 const seven=bounty&&hero.hole.some(c=>rank(c)===7)&&hero.hole.some(c=>rank(c)===2)&&suit(hero.hole[0])!==suit(hero.hole[1]);
 const percent=x=>Math.round(x*100)+'%';
 const margin=equity-price;
 const highEquity=equity>Math.max(.60,1/live().length+.20);
 const preferred=o.call&&margin<-.025?'fold':o.canRaise&&highEquity?'raise':'call';
 const target=Math.min(o.max,Math.max(o.min,bet+Math.round((pot()+o.call)*.55)));
 const aggro=bet?'Raise':'Bet',passive=o.call?'Call '+chip(o.call):'Check';
 const pick=preferred==='fold'?'Fold':preferred==='raise'?aggro+' to '+chip(target):passive;
 const streetName=['Preflop','Flop','Turn','River'][street];
 const context='Hand '+hand+' · '+streetName+' · '+live().length+' players · Pot '+chip(pot());
 const holding='Your cards: '+hero.hole.map(cardText).join(' / ')+'.';
 const boardsText=boards.filter(b=>b.length).map((b,i)=>(dual?'Board '+(i?'B':'A'):'Board')+': '+b.map(cardText).join(' ')+' — '+bestFive(hero.hole,b).label+'.');
 const why=preferred==='fold'?'The price is too high for the estimated share of the pot you can win.':preferred==='raise'?'Your hand has a substantial estimated equity edge. Betting for value gives weaker hands a chance to pay you.':o.call?'The call price is low enough to continue. A larger commitment needs a stronger case about which opponents would call.':'Checking keeps your equity alive for free. The estimate alone gives little reason to build a bigger pot here.';
 const odds=o.call?'You owe '+chip(o.call)+' to contest '+chip(eligiblePot)+' already eligible chips. After calling, your break-even share is '+chip(o.call)+' ÷ '+chip(eligiblePot+o.call)+' = '+percent(price)+'. The simulation estimates '+percent(equity)+'.':'You owe 0. The free check preserves your estimated '+percent(equity)+' share without committing another chip.';
 const comparisons={};
 comparisons.fold=o.call?(preferred==='fold'?'Folding caps your additional cost at zero. Chips already committed stay in the pot either way.':'Folding saves '+chip(o.call)+' now but gives up your chance at the '+chip(eligiblePot)+' eligible chips already in the middle.'):'Folding gives up the hand for the same immediate price as checking: zero. Checking is better here.';
 comparisons.call=o.call?(Math.abs(margin)<=.06?'This is a close price decision. A stronger opponent range or another bet can swing it either way.':margin>0?'The estimated equity clears the price. Calling keeps weaker holdings in and limits the amount exposed to stronger hands.':'The estimated equity misses the price. A call would need extra value from later bets, or a weaker opponent range, to justify the difference.'):'Checking keeps weaker hands in. '+(street===3?'If everyone checks behind, you reach showdown for free.':'You may see another community card for free, though a player behind you can still bet.');
 if(o.canRaise)comparisons.raise=(preferred==='raise'?'The suggested total of '+chip(target)+' adds '+chip(target-hero.invest)+' from your stack. A smaller size can earn more calls; a larger size earns more per call but can fold out the hands you beat.':'Increasing the price can win the pot immediately, but callers usually have stronger hands than the random range in the estimate. A bluff needs enough folds to cover that extra risk.')+' The legal total is '+chip(Math.min(o.min,o.max))+' to '+chip(o.max)+'.';
 const choices=[{label:'Fold',text:comparisons.fold},{label:passive,text:comparisons.call}];
 if(o.canRaise){
 choices.push({label:aggro+' / sizing',text:comparisons.raise});
 if(o.max>o.min){const shove=o.max===hero.stack+hero.invest;choices.push({label:shove?'All-in':'Maximum pot raise',text:'At '+chip(o.max)+' total you put in '+chip(o.max-hero.invest)+' more. '+(shove?'You give up all later sizing decisions.':'Pot-limit rules cap the size here.')+' This size is most attractive when worse hands will still call or better hands often fold. The simulation does not estimate those reactions.'})}
 }
 const positional=next(viewer,p=>!p.fold&&p.stack>0&&(p.at===null||p.invest<bet)&&p.i!==viewer)>=0?'Another player may still act, so a call does not guarantee this price takes you to showdown.':'If you check or call, no opponent currently owes an action on this street.';
 const reasoning=[holding,...boardsText,odds,positional];
 if(street<3&&o.call)reasoning.push('The break-even figure assumes no more money enters the pot. Later bets can change how much of that equity you actually collect.');
 const notes=boards.map((_,i)=>(dual?'Board '+(i?'B':'A')+' estimated share: ':'Estimated pot share: ')+percent(shares[i]/trials));
 if(dual)notes.push('Each board pays half of each pot. Consider your combined equity across both boards.');
 if(plo)notes.push('Omaha uses exactly two hole cards and three board cards. Your maximum legal raise-to here is '+chip(o.max)+'.');
 if(bomb)notes.push('This bomb pot started with two big blinds per seat. Everyone saw the flop without preflop betting.');
 if(bounty)notes.push(seven?'You hold 7–2 offsuit. Scooping can earn up to 200 extra per opponent. This bonus is excluded from the equity estimate.':'Seven-deuce is live: an opponent can earn a bounty for scooping with 7–2 offsuit.');
 notes.push('Estimate against random legal hands. Position, opponent ranges, fold equity and future bets can change the best play.');
 lessonRevision=revision;return cachedLesson={pick,why,notes,context,reasoning,choices,comparisons,preferred,target,invest:hero.invest,passive,aggro};
}
function snapshot(viewer){
 renderFor(viewer);
 return {tracker:{players:names,actions:actionTape},recap:handRecap,chips:{events:chipEvents.slice(-96),middle:finished?0:pot()-seats.reduce((n,p)=>n+p.invest,0),bets:seats.map(p=>finished?0:p.invest)},deckCount:deck.length,street,review:settings.training&&viewer===0?lastReview:null,lesson:trainingLesson(viewer),hand,actor,revision,finished,seatCount:seats.length,secondsLeft:finished?0:Math.max(0,Math.ceil((paused?frozenMs:deadline-Date.now())/1000)),checkFree:actor===viewer&&options(viewer).call===0,turn:actor===viewer,seat:viewer,rules:{plo,dual,bounty,bomb},fields:publicFields()};
}
function requestMove(viewer,req){
 if(paused||ended)return;
 if(req.hand!==hand||req.revision!==revision)return;
 if(settings.training&&viewer===0&&finished&&req.type==='practiceDeal'){
   recordHand();for(const p of seats)p.stack=settings.stack;
   finished=false;deal();return;
 }
 if(req.type==='again'&&viewer===0&&finished&&tableOver()){start();return}
 if(finished){
 if(seats[viewer].hole.length&&seats[viewer].disclosure==='private'){
 if(req.type==='show')reveal(seats[viewer],'Shows');else if(req.type==='muck')muck(seats[viewer]);else return;
 render();
 }return}
 if(actor===viewer){if(Date.now()>=deadline)expireTurn();else move(viewer,req)}
}

