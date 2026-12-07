import { resetFormation } from './players.js';
// Presentation fixtures use exactly the normal renderer and normal match objects.
// Remove the query to play the full match; these never replace player-controlled gameplay.
export function applyScreenshotState(s, name) {
  if(!name)return;
  s.mode='play';s.frozen=true;resetFormation(s);
  if(name==='play'||name==='2-play') {
    s.score=[1,0];s.time=74;s.elapsed=46;s.mode='goal';s.scoringTeam=0;s.goalTimer=2;
    const positions=[[165,459],[515,490],[770,337],[840,570],[997,447],[1038,482],[855,445],[742,365],[913,565],[655,480]];
    s.players.forEach((p,i)=>{p.x=positions[i][0];p.y=positions[i][1];});s.players[5].dive=0.6;
    Object.assign(s.ball,{x:1080,y:455,z:12,owner:null,vx:650,vy:0,kind:'shot',trail:Array.from({length:16},(_,i)=>({x:1074-i*8,y:455+i*0.4,z:14+i*2}))});
    s.controlled=4;
    for(let i=0;i<65;i++)s.particles.push({x:950+(i*41)%160,y:300+(i*29)%260,life:1.5,vx:0,vy:0,color:i%2?'#ffc05a':'#39dbca'});
  }
  if(name==='end'||name==='3-end') {
    s.mode='end';s.time=0;s.score=[3,1];s.shots=[9,6];s.passes=14;s.best='4-touch rooftop finish';s.elapsed=120;
  }
}
