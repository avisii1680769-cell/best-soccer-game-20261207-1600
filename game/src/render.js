import { FIELD as F, COLORS as C, clamp } from './config.js';
const TAU=Math.PI*2;
function rect(c,x,y,w,h,color,r=0) { c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill(); }
function line(c,x,y,x2,y2,color,width=1) { c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke(); }
function text(c,str,x,y,size=14,color=C.white,align='left',weight=600) { c.font=`${weight} ${size}px Arial, sans-serif`;c.textAlign=align;c.fillStyle=color;c.fillText(str,x,y); }
function circle(c,x,y,r,color,stroke=null,width=1) { c.beginPath();c.arc(x,y,r,0,TAU);if(color){c.fillStyle=color;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();} }
export function drawCityAndCrowd(c,s) {
  const sky=c.createLinearGradient(0,0,0,280);sky.addColorStop(0,'#111c37');sky.addColorStop(0.55,'#61475a');sky.addColorStop(1,'#b37165');rect(c,0,0,1200,800,sky);
  circle(c,1010,82,26,'#f5cfab');circle(c,1001,74,25,'#36314b');
  for(let i=0;i<55;i++)circle(c,(i*191+33)%1200,14+(i*47)%125,i%4===0?1.2:0.6,'#c3c9db');
  for(let layer=0;layer<2;layer++)for(let i=0;i<27;i++) {
    const x=i*49-layer*20,h=25+(i*37+layer*31)%88,y=219-h+layer*17;
    rect(c,x,y,42,h+40,layer?'#182a3a':'#333447');
    if(i%4===0)line(c,x+20,y,x+20,y-20,'#253344',2);
    for(let wy=y+10;wy<216;wy+=13)for(let wx=x+7;wx<x+37;wx+=12)if((wx+wy+i)%5>1)rect(c,wx,wy,3,4,layer?'#ad9567':'#8c7570');
  }
  rect(c,65,207,1070,488,'#16272f',18);rect(c,78,220,1044,466,'#30454a',8);
  // Terrace silhouettes bounce in waves during a goal, not just a static banner.
  for(let row=0;row<2;row++)for(let i=0;i<95;i++) {
    const x=93+i*10.8,y=218+row*12;
    const bounce=s.mode==='goal'?Math.abs(Math.sin(s.elapsed*12+i*0.8))*8:Math.sin(s.elapsed*1.2+i)*0.8;
    const color=i%5===0?C.amber:i%3===0?C.teal:'#8f9da2';
    rect(c,x-2,y-bounce,5,7,color,2);circle(c,x+0.5,y-3-bounce,2.6,'#c6a087');
    if(s.mode==='goal') { line(c,x-1,y+1-bounce,x-5,y-6-bounce,color,2);line(c,x+3,y+1-bounce,x+7,y-6-bounce,color,2); }
  }
  // Wire fence stays above the touchline to preserve full-pitch clarity.
  for(let i=0;i<33;i++)line(c,87+i*32,197,87+i*32,242,'#a5c9c933',1);
  line(c,87,199,1110,199,'#aac7c94d');line(c,87,240,1110,240,'#aac7c94d');
  for(const x of [74,1126]) {
    line(c,x,172,x,418,'#638188',5);rect(c,x-30,158,60,15,'#304653',3);
    for(let j=0;j<5;j++)rect(c,x-26+j*11,161,8,8,'#ffffd9',2);
    const glow=c.createRadialGradient(x,168,2,x,168,180);glow.addColorStop(0,'#fff9bc36');glow.addColorStop(1,'#fff9bc00');rect(c,x-180,20,360,360,glow);
    c.fillStyle='#fff6bc08';c.beginPath();c.moveTo(x-24,174);c.lineTo(x+190,660);c.lineTo(x-150,660);c.closePath();c.fill();
  }
}
export function drawPitch(c) {
  rect(c,115,244,970,430,'#84c1a4',2);rect(c,F.left,F.top,944,414,'#2f805e');
  for(let i=0;i<12;i++)rect(c,F.left+i*944/12,F.top,944/12,414,i%2?'#328963':'#2d7e5c');
  // Fine turf texture, original and deterministic.
  for(let i=0;i<600;i++)rect(c,132+(i*107)%934,256+(i*71)%404,1,2,i%2?'#b1d2900b':'#062d230d');
  c.strokeStyle='#e4eee0b8';c.lineWidth=2;c.strokeRect(138,262,924,394);
  line(c,600,262,600,656,'#e4eee0b8',2);circle(c,600,459,64,null,'#e4eee0b8',2);circle(c,600,459,3,'#e4eee0');
  for(const side of [0,1]) {
    const x=side?1062:138,dir=side?-1:1;
    c.strokeRect(side?924:138,331,138,256);c.strokeRect(side?1010:138,394,52,130);
    circle(c,x+dir*103,459,3,'#e4eee0');
    c.beginPath();c.arc(x+dir*103,459,62,side?Math.PI*0.7:-Math.PI*0.3,side?Math.PI*1.3:Math.PI*0.3);c.stroke();
    for(const y of [262,656]) { c.beginPath();c.arc(x,y,13,side?(y===262?Math.PI/2:Math.PI):(y===262?0:-Math.PI/2),side?(y===262?Math.PI:Math.PI*1.5):(y===262?Math.PI/2:0));c.stroke(); }
  }
  // Goal nets extend beyond the playable line on both ends.
  for(const side of [0,1]) {
    const x=side?1072:90;
    rect(c,x,399,38,120,'#d8e7df17');
    for(let i=0;i<6;i++)line(c,x+i*7,400,x+i*7,518,'#ecf2de40');
    for(let y=400;y<520;y+=10)line(c,x,y,x+38,y,'#ecf2de40');
    line(c,x,399,x+38,399,'#ebf1de',4);line(c,x,519,x+38,519,'#ebf1de',4);
    line(c,side?1072:128,399,side?1072:128,519,'#fffbed',4);
    line(c,side?1110:90,399,side?1110:90,519,'#8fa7a0',2);
  }
  text(c,'ARROWS  →',266,690,10,C.amber,'center',700);text(c,'←  TIDE',932,690,10,C.teal,'center',700);
  text(c,'ROOFTOP ATHLETIC CLUB  /  EST. 2026',600,688,10,'#9cb2ae','center',600);
}
function drawPlayer(c,p,s) {
  const selected=p.id===s.controlled, color=p.team===0?C.amber:C.teal;
  const moving=Math.hypot(p.vx,p.vy)>20, walk=moving?Math.sin(s.elapsed*17+p.id)*4:0;
  c.save();c.translate(p.x,p.y);
  c.fillStyle='#08281e55';c.beginPath();c.ellipse(3,5,15,7,0,0,TAU);c.fill();
  if(selected) { c.strokeStyle='#fff3ba';c.lineWidth=2.5;c.beginPath();c.ellipse(0,3,19,10,0,0,TAU);c.stroke();
    c.fillStyle=C.amber;c.beginPath();c.moveTo(-5,-41);c.lineTo(5,-41);c.lineTo(0,-34);c.fill();
  }
  if(p.dive>0)c.rotate((p.y>459?1:-1)*0.9);
  line(c,-5,-1,-6+walk,6,'#142c34',5);line(c,5,-1,6-walk,6,'#142c34',5);
  line(c,-6+walk,7,-2+walk,7,'#fff7d4',3);line(c,6-walk,7,10-walk,7,'#fff7d4',3);
  rect(c,-10,-24,20,25,p.keeper?'#d7c7ef':color,5);
  rect(c,-10,-24,20,5,p.team===0?'#ffe4a2':'#a5fff0',3);
  line(c,-10,-18,-15,-10-walk,'#c99976',5);line(c,10,-18,15,-10+walk,'#c99976',5);
  text(c,String(p.number),0,-7,12,p.keeper?'#41365e':'#152c32','center',900);
  circle(c,0,-29,7,'#d6a67d');c.fillStyle='#253036';c.beginPath();c.arc(0,-31,7,Math.PI,TAU);c.fill();
  if(selected) {
    rect(c,-16,15,32,4,'#132c32',2);rect(c,-16,15,32*p.stamina,4,p.stamina<0.25?'#f2756b':C.amber,2);
    text(c,'CAPTAIN',0,33,9,'#fff1b4','center',800);
  } else if(p.call>0&&p.team===0&&s.mode==='play') {
    rect(c,-18,-57,36,18,'#142a32e8',6);text(c,'HERE',0,-44,9,C.amber,'center',800);
  }
  c.restore();
}
export function drawBall(c,b) {
  if(b.owner===null)for(let i=b.trail.length-1;i>=0;i--) {
    const p=b.trail[i],alpha=(1-i/b.trail.length)*0.55;
    circle(c,p.x,p.y-p.z*0.55,Math.max(1,5-i*0.2),`rgba(255,225,158,${alpha})`);
  }
  const height=b.z*0.55;
  c.fillStyle='#07261b66';c.beginPath();c.ellipse(b.x+height*0.12,b.y+4,7+height*0.02,4,0,0,TAU);c.fill();
  circle(c,b.x,b.y-height,7,'#fff9df','#102b32',1.5);
  circle(c,b.x+1,b.y-height,2.3,'#213842');line(c,b.x-5,b.y-height-3,b.x-2,b.y-height-1,'#213842',1.5);
  line(c,b.x+3,b.y-height+2,b.x+5,b.y-height+4,'#213842',1.5);
}
export function drawScoreboard(c,s,audio) {
  text(c,'R O O F T O P   S T R I K E R S',50,42,22,'#fff2d6','left',900);
  text(c,'AFTER-HOURS FOOTBALL  /  CITY LEAGUE  /  5 v 5',51,64,10,'#b9c0d0');
  rect(c,1012,26,138,32,'#142735cc',16);circle(c,1029,42,3,C.teal);text(c,'LOCAL  ·  OFFLINE',1041,46,10,'#c7e2df');
  rect(c,245,91,710,92,'#101f2ef5',12);rect(c,245,106,4,57,C.amber);rect(c,951,106,4,57,C.teal);
  text(c,'AMBER ARROWS',423,123,17,C.amber,'center',800);text(c,'TEAL TIDE',777,123,17,C.teal,'center',800);
  text(c,'YOU  /  ATTACK RIGHT',423,147,10,'#a8b6bd','center');text(c,'AWAY  /  CITY RIVALS',777,147,10,'#a8b6bd','center');
  text(c,`${s.score[0]}  :  ${s.score[1]}`,600,135,36,'#fff5d8','center',900);
  const seconds=Math.ceil(s.time), clock=`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
  rect(c,555,150,90,25,s.time<20?'#753c3b':'#2c444d',7);text(c,clock,600,168,17,'#ffedbf','center',800);
  text(c,s.mode==='end'?'FULL TIME':'120 SECONDS. ONE ROOFTOP. MAKE IT COUNT.',600,198,10,'#d5c1b5','center',700);
  rect(c,50,717,1100,57,'#142a35',10);
  text(c,'WASD',72,741,13,'#ffe2a0','left',800);text(c,'MOVE',120,741,10,'#b8cad0');
  text(c,'SHIFT',176,741,13,'#ffe2a0','left',800);text(c,'SPRINT',225,741,10,'#b8cad0');
  text(c,'X / RMB',293,741,13,'#ffe2a0','left',800);text(c,'PASS',360,741,10,'#b8cad0');
  text(c,'HOLD LMB / SPACE',420,741,13,'#ffe2a0','left',800);text(c,'SHOOT',563,741,10,'#b8cad0');
  text(c,'P  PAUSE    H  HELP    R  RESTART',72,761,10,'#87a4b0');
  text(c,audio.muted?'M  SOUND OFF':'M  SOUND ON',1118,742,11,audio.muted?'#91a3af':C.teal,'right',700);
  text(c,'BUILD THE MOVE. EARN THE FINISH.',1118,761,10,'#87a4b0','right');
  if(s.noticeTime>0&&s.mode==='play')text(c,s.notice,600,707,11,'#ffe4a2','center',700);
}
function panel(c,x,y,w,h) { rect(c,x,y,w,h,'#0b1e2bf2',16);c.strokeStyle='#7ca6a94d';c.lineWidth=1;c.strokeRect(x+12,y+12,w-24,h-24); }
function button(c,str,x,y,w=240) { rect(c,x-w/2,y,w,43,C.amber,7);text(c,str,x,y+28,14,'#192e35','center',900); }
export function drawMenu(c,s) {
  if(s.mode==='title') {
    rect(c,0,235,1200,440,'#071b2980');panel(c,306,290,588,322);
    text(c,'THE CITY IS YOUR STADIUM.',600,331,12,C.teal,'center',800);
    text(c,'OWN THE NIGHT.',600,376,38,'#fff2d6','center',900);
    text(c,'Above the traffic. Under the lights. Two crews, one rooftop.',600,408,14,'#bacbd2','center',400);
    text(c,'Captain the Arrows through 120 seconds of after-hours football.',600,433,14,'#bacbd2','center',400);
    text(c,'Pass wide. Sprint into space. Charge a shot past the keeper.',600,470,14,C.amber,'center');
    button(c,'ENTER / CLICK TO KICK OFF',600,495,340);
    text(c,'WASD move   ·   SHIFT sprint   ·   X pass   ·   SPACE shoot',600,566,12,'#b9ced3','center');
    text(c,'Mouse aim  ·  Hold click to charge  ·  H for the playbook',600,588,11,'#8ea9b3','center');
  }
  if(s.mode==='pause'||s.help) {
    panel(c,330,300,540,320);
    text(c,s.help?'THE ROOFTOP PLAYBOOK':'TAKE A BREATHER',600,346,26,'#fff2d6','center',900);
    const rows=s.help?['WASD / arrows — move your marked captain','SHIFT — sprint; release to recover stamina','X / right click — pass toward your aim; follow the runner','Hold left click — charge; release for a rising shot','SPACE — quick shot toward the right-hand goal','Press into a rival to tackle. Find space before shooting.']:['The clock is stopped. The city can wait.','Pass to a winger, then cut inside for a clear shot.','R restarts a full 120-second match.','M toggles all synthesised stadium sound.'];
    rows.forEach((str,i)=>text(c,str,600,380+i*27,13,'#bed1d4','center',400));
    button(c,s.help?'H / ENTER TO RETURN':'P / ENTER TO RESUME',600,560,285);
  }
  if(s.mode==='goal') {
    panel(c,390,286,420,132);text(c,'GOOOAL!',600,345,46,s.scoringTeam===0?C.amber:C.teal,'center',900);
    text(c,s.scoringTeam===0?'AMBER ARROWS · THE ROOFTOP ERUPTS':'TEAL TIDE · ANSWER THE CHALLENGE',600,379,13,'#e1ece6','center',800);
    text(c,'Kickoff in a moment…',600,403,11,'#9eb8bd','center');
  }
  if(s.mode==='end') {
    panel(c,330,292,540,335);
    text(c,'FULL TIME  /  ROOFTOP CITY LEAGUE',600,329,11,C.teal,'center',800);
    text(c,s.score[0]>s.score[1]?'THE NIGHT IS YOURS':s.score[0]===s.score[1]?'HONOURS EVEN':'BACK UNDER THE LIGHTS',600,372,29,'#fff0cf','center',900);
    text(c,`${s.score[0]}  —  ${s.score[1]}`,600,426,45,C.amber,'center',900);
    text(c,`ARROWS   ${s.shots[0]} SHOTS   /   ${s.passes} PASSES     ·     TIDE   ${s.shots[1]} SHOTS`,600,462,12,'#bdd0d2','center');
    text(c,'BEST MOMENT',600,496,10,C.teal,'center',800);text(c,s.best,600,519,16,'#fff0cf','center');
    button(c,'ENTER / CLICK · PLAY AGAIN',600,549,322);
    text(c,'Same rooftop. A new story.',600,610,11,'#8eacb5','center');
  }
}
export function renderGame(c,s,input,audio) {
  c.clearRect(0,0,1200,800);drawCityAndCrowd(c,s);
  c.save();if(s.shake>0)c.translate(Math.sin(s.elapsed*57)*s.shake*5,Math.cos(s.elapsed*43)*s.shake*3);
  drawPitch(c);
  if(s.mode==='play'&&s.ball.owner===s.controlled) {
    const p=s.players[s.controlled], aim=input.mouseAim?input.aim:{x:F.right,y:F.cy};
    const len=Math.hypot(aim.x-p.x,aim.y-p.y)||1;
    c.setLineDash([5,7]);line(c,p.x,p.y,p.x+(aim.x-p.x)/len*75,p.y+(aim.y-p.y)/len*75,'#ffe7aa88',2);c.setLineDash([]);
    if(input.charging) { c.strokeStyle=C.amber;c.lineWidth=4;c.beginPath();c.arc(p.x,p.y,25,-Math.PI/2,-Math.PI/2+TAU*input.charge);c.stroke(); }
  }
  for(const p of [...s.players].sort((a,b)=>a.y-b.y))drawPlayer(c,p,s);
  drawBall(c,s.ball);
  for(const p of s.particles) { c.globalAlpha=clamp(p.life,0,1);rect(c,p.x,p.y,4,7,p.color); }c.globalAlpha=1;
  c.restore();drawScoreboard(c,s,audio);drawMenu(c,s);
}
