import { FIELD as F, distance, direction, attack } from './config.js';
export function createBall() { return { x:600,y:459,z:0,vx:0,vy:0,vz:0,owner:4,lastTeam:0,lock:0,trail:[],kind:'dribble' }; }
export function launchBall(s, p, target, power, kind, audio) {
  const b=s.ball, d=direction(target.x-p.x,target.y-p.y);
  b.owner=null; b.x=p.x+d.x*20; b.y=p.y+d.y*20;
  b.vx=d.x*power; b.vy=d.y*power; b.z=3;
  b.vz=kind==='shot'?100+power*0.19:25;
  b.lock=0.23; b.lastTeam=p.team; b.kind=kind; p.cooldown=0.55;
  b.trail=[]; audio.kick();
}
export function updateBall(s, dt, audio, goal) {
  const b=s.ball;
  b.lock=Math.max(0,b.lock-dt);
  if(b.owner!==null) {
    const p=s.players[b.owner], n=direction(p.vx||attack(p.team)*35,p.vy);
    b.x=p.x+n.x*17; b.y=p.y+n.y*17; b.z=0; b.vx=p.vx; b.vy=p.vy;
  } else {
    b.trail.unshift({x:b.x,y:b.y,z:b.z}); if(b.trail.length>16)b.trail.pop();
    b.x+=b.vx*dt; b.y+=b.vy*dt; b.z+=b.vz*dt; b.vz-=490*dt;
    if(b.z<0) { b.z=0; b.vz=Math.abs(b.vz)>65?-b.vz*0.3:0; }
    const drag=Math.exp(-(b.z>1?0.24:0.95)*dt); b.vx*=drag; b.vy*=drag;
    // Posts are solid, and high balls rebound from the rooftop safety net.
    for(const x of [F.left,F.right]) for(const y of [F.goalTop,F.goalBottom]) {
      if(Math.hypot(b.x-x,b.y-y)<11 && b.z<48) { b.vx*=-0.85; b.vy+=(b.y-y)*12; b.x+=Math.sign(600-x)*12; }
    }
    if(b.y<F.top+5||b.y>F.bottom-5) { b.y=Math.max(F.top+5,Math.min(F.bottom-5,b.y)); b.vy*=-0.7; }
    if(b.x<F.left||b.x>F.right) {
      if(b.y>F.goalTop+5&&b.y<F.goalBottom-5&&b.z<55) { goal(b.x>600?0:1); return; }
      b.x=Math.max(F.left,Math.min(F.right,b.x)); b.vx*=-0.65;
    }
  }
  // A dribble over the line is a goal too, with the same mouth and height rules.
  if(b.owner!==null&&(b.x<F.left||b.x>F.right)&&b.y>F.goalTop+5&&b.y<F.goalBottom-5) {
    goal(b.x>600?0:1);return;
  }
  // Pressing requires continuous contact; distant encounters never accumulate.
  for(const p of s.players) {
    if(b.owner===null||s.players[b.owner].team===p.team||distance(p,s.players[b.owner])>23)p.press=0;
  }
  if(b.lock<=0) {
    for(const p of s.players) {
      if(p.cooldown>0||b.z>30||distance(p,b)>25)continue;
      if(b.owner===p.id)continue;
      if(b.owner!==null) {
        const carrier=s.players[b.owner];
        if(carrier.team===p.team)continue;
        if(distance(p,carrier)>23)continue;
        // Pressing takes a short contact window, so a sprint can break the press.
        p.press=(p.press||0)+dt;
        if(p.press<0.14)continue;
        carrier.cooldown=0.65; s.notice=p.team===0?'BALL WON · find the open runner':'UNDER PRESSURE · pass early'; s.noticeTime=1.3;
      }
      if(p.keeper && b.owner===null && Math.hypot(b.vx,b.vy)>240) {
        b.vx=-b.vx*0.62; b.vy=(b.y-F.cy)*4; b.vz=100; b.lock=0.4; p.dive=0.6; p.cooldown=0.5; s.saves[p.team]++; audio.kick();
        s.notice='GREAT SAVE · follow the rebound'; s.noticeTime=1.5; return;
      }
      b.owner=p.id; b.lastTeam=p.team; b.trail=[]; b.vx=b.vy=b.vz=0;
      if(p.team===0&&!p.keeper)s.controlled=p.id;
      p.press=0; b.lock=0.2; break;
    }
  }
}
