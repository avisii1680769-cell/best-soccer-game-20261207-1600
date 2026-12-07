import { FIELD as F, attack, clamp, distance } from './config.js';
import { movePlayer } from './players.js';
import { launchBall } from './ball.js';
export function updateTeamAI(s, dt, audio) {
  const b=s.ball, owner=b.owner===null?null:s.players[b.owner];
  for(const team of [0,1]) {
    const squad=s.players.filter(p=>p.team===team&&!p.keeper);
    const chaser=[...squad].sort((a,c)=>distance(a,b)-distance(c,b))[0];
    for(const p of s.players.filter(p=>p.team===team)) {
      if(p.id===s.controlled&&team===0)continue;
      const dir=attack(team), goalX=team===0?F.right:F.left;
      let tx=p.homeX, ty=p.homeY, speed=105;
      if(p.keeper) {
        tx=team===0?F.left+25:F.right-25;
        ty=clamp(F.cy+(b.y-F.cy)*0.65,F.goalTop+12,F.goalBottom-12);
        if(!owner&&Math.abs(b.x-tx)<190) {
          const intercept=b.y+(b.vy*(tx-b.x)/(b.vx||1));
          ty=clamp(intercept,F.goalTop+9,F.goalBottom-9); speed=185;
        }
        if(owner?.id===p.id) { const mate=squad[0]; launchBall(s,p,mate,420,'pass',audio); }
      } else if(owner?.id===p.id) {
        tx=goalX-dir*35; ty=F.cy+(p.homeY-F.cy)*0.22; speed=115;
        const range=Math.abs(goalX-p.x);
        if(range<285&&p.cooldown<=0) {
          const aim=F.cy+(Math.sin(s.elapsed*2.1)*34);
          launchBall(s,p,{x:goalX,y:aim},510,'shot',audio); s.shots[team]++;
        } else if(p.cooldown<=0&&s.players.some(o=>o.team!==team&&distance(o,p)<57)) {
          const mates=squad.filter(o=>o!==p).sort((a,c)=>(c.x-a.x)*dir);
          const mate=mates.find(o=>distance(o,p)>80);
          if(mate)launchBall(s,p,mate,410,'pass',audio);
        }
      } else if(!owner||owner.team!==team) {
        if(p===chaser) { tx=b.x; ty=b.y; speed=team===1?125:118; }
        else {
          const mark=s.players[5*(1-team)+(p.id%5)];
          tx=clamp((mark.x+b.x)*0.5-dir*55,F.left+70,F.right-70);
          ty=(mark.y+p.homeY)*0.5;
        }
      } else {
        tx=clamp(b.x+dir*(p.number===9?145:105),F.left+65,F.right-65);
        ty=p.homeY+Math.sin(s.elapsed*0.9+p.number)*24;
        if(distance(p,b)>105&&distance(p,b)<360)p.call=0.5;
      }
      movePlayer(p,Math.abs(tx-p.x)>6?tx-p.x:0,Math.abs(ty-p.y)>6?ty-p.y:0,speed,dt);
    }
  }
}
