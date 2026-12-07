import { MATCH_SECONDS, FIELD as F, distance, direction } from './config.js';
import { createPlayers, movePlayer, separatePlayers, resetFormation } from './players.js';
import { createBall, launchBall, updateBall } from './ball.js';
import { updateTeamAI } from './ai.js';
export function createMatch() {
  const s={ mode:'title', players:createPlayers(),ball:createBall(),controlled:4, time:MATCH_SECONDS,elapsed:0, score:[0,0],shots:[0,0],saves:[0,0],passes:0,combo:0,best:'The city is waiting for your first move.',goalTimer:0,scoringTeam:0,shake:0,particles:[],notice:'PASS WIDE. CUT INSIDE. OWN THE NIGHT.',noticeTime:4,help:false, frozen:false };
  resetFormation(s); return s;
}
export function scoreGoal(s, team, audio) {
  if(s.mode!=='play') { input.pass=input.shoot=input.charging=false;input.charge=0;return; }
  s.score[team]++; s.scoringTeam=team; s.mode='goal'; s.goalTimer=2.7; s.shake=1; audio.cheer(); audio.whistle();
  s.best=team===0?(s.combo>0?`${s.combo+1}-touch rooftop finish`:'Captain’s rising strike'):'A last-ditch rooftop battle';
  s.combo=0;
  for(let i=0;i<90;i++)s.particles.push({x:team===0?1060:140,y:459,vx:Math.cos(i*2.4)*(50+i*3),vy:Math.sin(i*2.4)*(50+i*2)-60,life:2.7,color:i%2?'#ffc05a':'#39dbca'});
}
export function passToRunner(s,input,audio) {
  const p=s.players[s.controlled]; if(s.ball.owner!==p.id)return;
  const aim=input.mouseAim?input.aim:{x:p.x+400,y:p.y};
  const d=direction(aim.x-p.x,aim.y-p.y);
  const mates=s.players.filter(q=>q.team===0&&q!==p&&!q.keeper);
  mates.sort((a,b)=> {
    const rank=q=>{const n=direction(q.x-p.x,q.y-p.y);return (1-(n.x*d.x+n.y*d.y))*350+distance(q,p)*0.2;};
    return rank(a)-rank(b);
  });
  const target=mates[0];
  launchBall(s,p,{x:target.x+target.vx*0.2,y:target.y+target.vy*0.2},Math.min(610,290+distance(p,target)*0.65),'pass',audio);
  s.passes++; s.combo++; s.notice='PASS & MOVE · runner selected'; s.noticeTime=1.5;
  // The receiver must be ready even during the opening formation cooldown.
  target.cooldown=0;
  s.controlled=target.id;
}
export function updateMatch(s,input,audio,dt) {
  if(s.frozen)return;
  s.elapsed+=dt;
  s.shake=Math.max(0,s.shake-dt*1.7);
  for(const p of s.particles) { p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=100*dt;p.life-=dt; }
  s.particles=s.particles.filter(p=>p.life>0);
  if(s.mode==='goal') {
    s.goalTimer-=dt;
    if(s.goalTimer<=0) { resetFormation(s,1-s.scoringTeam);s.mode=s.time<=0?'end':'play';if(s.mode==='end')audio.whistle(); }
    return;
  }
  if(s.mode!=='play') { input.pass=input.shoot=input.charging=false;input.charge=0;return; }
  s.time=Math.max(0,s.time-dt);
  if(s.time<=0) { s.mode='end';audio.whistle();return; }
  s.noticeTime=Math.max(0,s.noticeTime-dt);
  for(const p of s.players) { p.cooldown=Math.max(0,p.cooldown-dt);p.dive=Math.max(0,p.dive-dt);p.call=Math.max(0,p.call-dt); }
  // Retain the captain while dribbling; choose the nearest outfield defender when possession changes.
  if(s.ball.owner!==null&&s.players[s.ball.owner].team===1) {
    const nearest=s.players.filter(p=>p.team===0&&!p.keeper).sort((a,b)=>distance(a,s.ball)-distance(b,s.ball))[0];
    if(distance(s.players[s.controlled],s.ball)>distance(nearest,s.ball)+45)s.controlled=nearest.id;
  }
  const p=s.players[s.controlled], k=input.keys;
  const dx=Number(k.has('d')||k.has('arrowright'))-Number(k.has('a')||k.has('arrowleft'));
  const dy=Number(k.has('s')||k.has('arrowdown'))-Number(k.has('w')||k.has('arrowup'));
  const sprint=k.has('shift')&&p.stamina>0.05&&(dx||dy);
  for(const teammate of s.players)if(teammate.id!==p.id)teammate.stamina=Math.min(1,teammate.stamina+0.19*dt);
  p.stamina=Math.max(0,Math.min(1,p.stamina+(sprint?-0.34:0.19)*dt));
  movePlayer(p,dx,dy,sprint?218:145,dt);
  if(input.charging)input.charge=Math.min(1,input.charge+dt*1.2);
  if(input.pass)passToRunner(s,input,audio);
  if(input.shoot&&s.ball.owner===p.id) {
    const target=input.mouseAim?input.aim:{x:F.right+30,y:F.cy};
    launchBall(s,p,target,480+input.charge*290,'shot',audio);s.shots[0]++;input.charge=0;
    s.notice='RISING SHOT · crash the rebound';s.noticeTime=1.4;
  }
  input.pass=input.shoot=false;
  updateTeamAI(s,dt,audio);separatePlayers(s.players);
  updateBall(s,dt,audio,team=>scoreGoal(s,team,audio));
  audio.swell(Math.max(0,1-Math.min(Math.abs(s.ball.x-F.left),Math.abs(s.ball.x-F.right))/230));
}
