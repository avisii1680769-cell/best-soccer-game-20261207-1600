import { createInput } from './input.js';
import { StadiumAudio } from './audio.js';
import { createMatch, updateMatch } from './match.js';
import { renderGame } from './render.js';
import { applyScreenshotState } from './shots.js';
const canvas=document.getElementById('game'), context=canvas.getContext('2d');
const audio=new StadiumAudio();let state=createMatch();
function startMatch() { state=createMatch();state.mode='play';input.shoot=input.pass=input.charging=false;input.charge=0;audio.whistle(); }
function clearActions() { input.shoot=input.pass=input.charging=false;input.charge=0; }
function command(key,point) {
  if(key!=='blur')audio.unlock();
  if(key==='m'){audio.toggle();return;}
  if(key==='r'){startMatch();return;}
  if(['p','escape','h','blur','enter'].includes(key))clearActions();
  if(key==='h'){if(state.mode==='play'||state.mode==='pause'){state.help=!state.help;state.mode=state.help?'pause':'play';}return;}
  if(key==='blur'){if(state.mode==='play')state.mode='pause';return;}
  if(key==='click') {
    if(point.x>1000&&point.y>717){audio.toggle();clearActions();return;}
    if(state.mode==='title'||state.mode==='end'){startMatch();return;}
    if(state.mode==='pause'){state.mode='play';state.help=false;clearActions();return;}
  }
  if(key==='enter') {
    if(state.mode==='title'||state.mode==='end')startMatch();
    else if(state.mode==='pause'){state.mode='play';state.help=false;}
  }
  if(key==='p'||key==='escape') {
    if(state.mode==='play')state.mode='pause';else if(state.mode==='pause'){state.mode='play';state.help=false;}
  }
}
const input=createInput(canvas,command);
applyScreenshotState(state,new URLSearchParams(location.search).get('shot'));
let previous=performance.now(), manualTime=false;
function tick(now) { const dt=Math.min(0.04,(now-previous)/1000);previous=now;if(!manualTime) { for(let remaining=dt;remaining>0;remaining-=1/120)updateMatch(state,input,audio,Math.min(1/120,remaining)); }renderGame(context,state,input,audio);requestAnimationFrame(tick); }
requestAnimationFrame(tick);
window.advanceTime=ms=> { manualTime=true; for(let t=0;t<ms;t+=1000/120)updateMatch(state,input,audio,Math.min(1000/120,ms-t)/1000);renderGame(context,state,input,audio); };
window.render_game_to_text=()=>JSON.stringify({coordinates:'1200x800; origin top-left; +x right; +y down',mode:state.mode,time:state.time,score:state.score,controlled:state.controlled,players:state.players,ball:state.ball,shots:state.shots,passes:state.passes,audioEvents:audio.events,muted:audio.muted,help:state.help,best:state.best});
// A small local inspection surface supports deterministic physics and input regression tests.
window.rooftop={ get state(){return state;},input,audio,start:startMatch };
