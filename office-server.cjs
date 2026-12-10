'use strict';
const http=require('node:http'),vm=require('node:vm'),crypto=require('node:crypto'),os=require('node:os');
const fs=require('node:fs'),path=require('node:path');
const page=fs.readFileSync(path.join(__dirname,'office-table.html'),'utf8'),source=fs.readFileSync(path.join(__dirname,'table-engine.js'),'utf8');
const seatNames=["Host","June","Miles","Val","Theo","Mira","Rory","Inez","Beau"];
const {decide,profiles}=require('./cpu-strategy.cjs');
const rooms=new Map();
function cpuLevel(choice,index){
 if(choice===undefined||choice==='Mixed')return ['Regular','Expert','Beginner'][index%3];
 if(!Object.hasOwn(profiles,choice))fail('Unknown CPU level.');
 return choice;
}
function tableSettings(raw={}){
 const defaults={stack:5000,sb:100,bb:200,ante:50};
 const values={};
 for(const [key,fallback] of Object.entries(defaults)){
  const value=raw[key]??fallback;
  if(!Number.isSafeInteger(value)||value<(key==='ante'?0:1)||value>10000000)fail('Enter whole-chip values within the allowed limits.');
  values[key]=value;
 }
 if(values.bb<values.sb||values.stack<values.bb||values.ante>=values.stack)fail('Use a big blind at least as large as the small blind, a stack of at least one big blind, and an ante smaller than the stack.');
 return values;
}
function fail(message){throw Error(message)}
function createGame(room){
 room.settings.cpuLevels=[...room.members.map(()=>null),...room.cpuLevels];
 const fields={},timers=new Set();
 const document={getElementById(id){
 if(!fields[id])fields[id]={classList:{toggle(k,v){fields[id][k]=v}}};
 return fields[id];
 }};
 const simulation=vm.createContext({decide,document,humans:room.humans,settings:room.settings,seatNames:seatNames.map((defaultName,i)=>room.members[i]?.name||defaultName),randomIndex:limit=>crypto.randomInt(limit),
 clearTimeout(id){clearTimeout(id);timers.delete(id)},
 setTimeout(fn,ms){const id=setTimeout(()=>{timers.delete(id);fn()},ms);timers.add(id);return id},
 setInterval(fn,ms){const id=setInterval(fn,ms);timers.add(id);return id},
 clearInterval(id){clearInterval(id);timers.delete(id)},
 publicFields(){let out={};for(const [id,obj] of Object.entries(fields)){
 if(['variant','double','seven','bomb'].includes(id))continue;
 out[id]={};for(const [k,v] of Object.entries(obj))if(typeof v==='string'||typeof v==='boolean'||typeof v==='number')out[id][k]=v;
 }return out}});
 function rules(){for(const [k,v] of Object.entries(room.rules))document.getElementById(k)[k==='variant'?'value':'checked']=v}
 rules();vm.runInContext(source,simulation);vm.runInContext('start()',simulation);
 return {rules,archive:n=>simulation.archivedHand(n),pause:()=>simulation.pauseTable(),unpause:()=>simulation.resumeTable(),end:()=>simulation.endTable(),snapshot:i=>simulation.snapshot(i),move:(i,input)=>simulation.requestMove(i,input),resume:()=>simulation.schedule(),close(){for(const t of timers)clearTimeout(t)}};
}
function newRoom(settings){
 if(rooms.size>=60)fail('Room limit reached');
 let code;do{code=crypto.randomBytes(5).toString('hex')}while(rooms.has(code));
 const room={code,settings,chat:[],chatSeq:0,cpus:0,cpuLevels:[],members:[],humans:new Set(),rules:{variant:'Hold’em',double:false,seven:false,bomb:false},game:null,last:Date.now()};
 rooms.set(code,room);return room;
}
function dispatch(input){
 const action=input.action,room=action==='create'?newRoom(tableSettings(input.settings)):rooms.get(input.room);if(!room)fail('Room unavailable. Ask the host for a new invite.');
 let member=room.members.find(m=>m.token===input.token),newMember=false;
 if(!member&&(action==='join'||action==='create')){
 if(room.game||room.members.length>=9)fail('Table already started or full.');
 const name=String(input.name||'').trim().normalize('NFC');
 if(!/^[\p{L}\p{N} ._’-]{1,20}$/u.test(name))fail('Enter a player name of 1–20 letters, numbers, spaces, periods, hyphens or underscores.');
 if(room.members.some(m=>m.name.toLowerCase()===name.toLowerCase()))fail('That name is already seated.');
 member={name,i:room.members.length,token:crypto.randomUUID(),last:Date.now()};room.members.push(member);room.cpus=Math.min(room.cpus,9-room.members.length);room.cpuLevels.length=room.cpus;room.humans.add(member.i);newMember=true;
 }
 if(!member)fail('Join the room first.');room.last=member.last=Date.now();
 if(!room.humans.has(member.i)){room.humans.add(member.i)}
 if(action==='chat'){
   const message=typeof input.message==='string'?input.message.trim():'';
   if(!message||message.length>400)fail('Enter a message of up to 400 characters.');
   if(Date.now()-(member.lastChat||0)<700)fail('Please wait a moment before sending again.');
   member.lastChat=Date.now();
   room.chat.push({id:++room.chatSeq,name:member.name,text:message});if(room.chat.length>100)room.chat.shift();
   return {messages:room.chat};
 }
 if(action==='create'&&newMember&&input.practice===true){
   const count=input.cpuCount;if(!Number.isInteger(count)||count<1||count>8)fail('Choose 1–8 CPUs.');
   room.cpuLevels=Array.from({length:count},(_,i)=>cpuLevel(input.level,i));
   room.settings.training=true;room.settings.seats=count+1;room.cpus=count;
   room.rules={variant:input.variant==='PLO'?'PLO':'Hold’em',bomb:input.bomb===true,seven:input.seven===true,double:input.double===true};room.game=createGame(room);
 }
 if(action==='archive')return room.game?room.game.archive(input.number):{total:0,entry:null};
 if(member.i===0&&action==='rules'){
 room.rules={variant:input.variant==='PLO'?'PLO':'Hold’em',double:input.double===true,seven:input.seven===true,bomb:input.bomb===true};room.game?.rules()
 }
 if(action==='cpu'){
  if(member.i!==0||room.game)fail('Only the host may change CPUs before the deal.');
  if(input.delta!==1&&input.delta!==-1)fail('Invalid CPU change.');
  if(input.delta===1&&room.cpus+room.members.length<9)room.cpuLevels.push(cpuLevel(input.level,room.cpus));
  if(input.delta===-1)room.cpuLevels.pop();
  room.cpus=room.cpuLevels.length;
 }
 if(action==='start'){
  if(member.i!==0)fail('Only the host can deal.');
  if(!room.game){
   const total=room.members.length+room.cpus;
   if(total<2)fail('Invite a player or add a CPU to start.');
   room.settings.seats=total;
   room.game=createGame(room);
  }
 }
 if(['pause','resume','end'].includes(action)){
  if(member.i!==0)fail('Only the host controls the table.');
  if(!room.game)fail('Deal the first hand first.');
  if(!room.result){
   if(action==='pause'){room.game.pause();room.paused=true}
   if(action==='resume'){room.game.unpause();room.paused=false}
   if(action==='end'){room.result=room.game.end();room.game.close();room.paused=false}
  }
 }
 if(action==='move'&&room.game&&!room.result&&!room.paused)room.game.move(member.i,input);
 return {myName:member.name,messages:room.chat.filter(m=>m.id>(Number(input.chatSince)||0)),paused:!!room.paused,result:room.result,room:room.code,host:member.i===0,started:!!room.game,humanCount:room.members.length,cpus:room.cpus,cpuLevels:room.cpuLevels,settings:room.settings,rules:room.rules,...(newMember?{token:member.token}:{}),
 message:room.members.map(m=>m.name+(m.i===0?' (host)':'')).join(', ')+' · '+room.members.length+' human / '+room.cpus+' CPU · '+(room.members.length+room.cpus)+'/9 seats',

 state:room.result?undefined:room.game?.snapshot(member.i)};
}
const server=http.createServer(async(req,res)=>{
 try{
 if(req.method==='GET'&&req.url==='/health'){res.writeHead(200);return res.end('ok')}
 if(req.method==='GET'&&req.url==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(page)}
 if(req.method!=='POST'||req.url!=='/api'){res.writeHead(404);return res.end()}
 let body='';for await(const chunk of req){body+=chunk;if(body.length>4096)fail('Request too large')}
 const data=dispatch(JSON.parse(body));res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))
 }catch(e){res.writeHead(400,{'Content-Type':'application/json'});res.end(JSON.stringify({error:e.message}))}
});
const port=Number(process.env.PORT||8080);
if(require.main===module){
 setInterval(()=>{for(const [key,r] of rooms){
 if(Date.now()-r.last>3600000){r.game?.close();rooms.delete(key);continue}
 if(!r.game||r.paused||r.result||r.settings.training)continue;for(const member of r.members)if(r.humans.has(member.i)&&Date.now()-member.last>90000){r.humans.delete(member.i);r.game.resume()}
 }},5000).unref();
 server.on('error',e=>{console.error('Unable to start table: '+e.message);process.exitCode=1});
 server.listen(port,'0.0.0.0',()=>{console.log('Open an office network address below in your browser. Keep this window open.');
 for(const list of Object.values(os.networkInterfaces()))for(const a of list||[])if(a.family==='IPv4'&&!a.internal)console.log('http://'+a.address+':'+port+'/');
 console.log('Host-only test: http://localhost:'+port+'/');});
}
module.exports={dispatch,rooms,server};
