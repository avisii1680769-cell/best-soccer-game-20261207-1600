import { FIELD as F, clamp, direction, distance } from './config.js';
export function createPlayers() {
  const spots = [[159,459],[380,459],[482,330],[482,588],[570,459]];
  return [0,1].flatMap(team => spots.map(([x,y],i) => ({
    id: team*5+i, team, number: [1,4,7,11,9][i], keeper: i===0,
    x: team ? 1200-x : x, y, homeX: team ? 1200-x : x, homeY:y,
    vx:0, vy:0, face: team ? -1 : 1, stamina:1, cooldown:0, dive:0, call:0
  })));
}
export function movePlayer(p, dx, dy, speed, dt) {
  const d = direction(dx,dy), moving = Math.hypot(dx,dy)>0.05;
  const tx = moving ? d.x*speed : 0, ty = moving ? d.y*speed : 0;
  const smooth = 1-Math.exp(-13*dt);
  p.vx += (tx-p.vx)*smooth; p.vy += (ty-p.vy)*smooth;
  p.x = clamp(p.x+p.vx*dt,F.left+13,F.right-13);
  p.y = clamp(p.y+p.vy*dt,F.top+15,F.bottom-13);
  if (Math.abs(p.vx)>10) p.face = Math.sign(p.vx);
}
export function separatePlayers(players) {
  for (let i=0;i<players.length;i++) for (let j=i+1;j<players.length;j++) {
    const a=players[i], b=players[j], d=distance(a,b);
    if (d>0 && d<22) {
      const n=direction(b.x-a.x,b.y-a.y), push=(22-d)*0.35;
      a.x-=n.x*push; a.y-=n.y*push; b.x+=n.x*push; b.y+=n.y*push;
    }
  }
}
export function resetFormation(state, kickoffTeam=0) {
  for (const p of state.players) { p.x=p.homeX; p.y=p.homeY; p.vx=p.vy=0; p.cooldown=0.6; }
  const captain = state.players[kickoffTeam*5+4];
  captain.x=600+(kickoffTeam===0?-18:18); captain.y=459;
  state.ball.x=600; state.ball.y=459; state.ball.z=0;
  state.ball.vx=state.ball.vy=state.ball.vz=0; state.ball.owner=captain.id; state.ball.trail=[];
  state.controlled=4;
}
