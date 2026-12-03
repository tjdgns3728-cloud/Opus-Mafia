// 게임 규칙을 별도 프로세스에서 실행하고 사람에게 보여줄 상태만 보낸다.
'use strict';
const readline=require('node:readline');
const E=require('./engine.js');
let s=null;
function view(){
 if(!s)return null;
 const me=s.players[0], end=s.phase==='ended';
 return {day:s.day,phase:s.phase,winner:s.winner,spoke:s.spoke,nominee:s.nominee,queue:s.queue,
  players:s.players.map(p=>({id:p.id,name:p.name,alive:p.alive,...(end?{role:p.role}:{})})),
  me:{role:me.role,alive:me.alive,private:me.private,partner:me.role==='mafia'?s.players.find(p=>p.id!==0&&p.role==='mafia').id:null},
  log:s.log,votes:s.votes,history:end?s.history:[],roleNames:E.roleName};
}
function handle(req){
 if(req.action==='start')s=E.create(req.role||'random');
 else if(!s)throw Error('게임을 먼저 시작해 주세요.');
 else if(req.action==='say')E.say(s,req.kind,req.target);
 else if(req.action==='nominate')E.nominate(s);
 else if(req.action==='vote')E.vote(s,req.choice);
 else if(req.action==='botVote')E.botVote(s);
 else if(req.action==='night')E.night(s,req.target);
 else if(req.action!=='state')throw Error('알 수 없는 행동입니다.');
 return view();
}
readline.createInterface({input:process.stdin,crlfDelay:Infinity}).on('line',line=>{
 try {process.stdout.write(JSON.stringify({ok:true,state:handle(JSON.parse(line))})+'\n');}
 catch(e){process.stdout.write(JSON.stringify({ok:false,error:e.message,state:view()})+'\n');}
});
