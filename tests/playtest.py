"""Real Chromium regression suite. Start serve.ts on 8765 first.
Requires Python Playwright; no game dependencies or external services.
Scenarios position normal match objects; all actions, physics and scoring use game code.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
ROOT=Path(__file__).resolve().parents[1]
checks=[]
def check(name, condition, evidence=None):
 assert condition, f'{name}: {evidence}'
 checks.append({'check':name,'passed':True,'evidence':evidence})
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1200,'height':800})
 errors=[]; external=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
 page.on('request',lambda r:external.append(r.url) if not r.url.startswith('http://127.0.0.1:8765/') else None)
 page.goto('http://127.0.0.1:8765/')
 page.wait_for_function('window.rooftop !== undefined')
 def state():return json.loads(page.evaluate('render_game_to_text()'))
 def step(ms):page.evaluate('(ms)=>advanceTime(ms)',ms)
 def restart():
  page.keyboard.press('r');step(0)
 def setup(js):page.evaluate('()=>{const s=rooftop.state;'+js+'}')
 check('title screen',state()['mode']=='title')
 page.keyboard.press('Enter');page.wait_for_timeout(550)
 check('real-time clock counts down',119<state()['time']<119.9,state()['time'])
 step(0);restart();x=state()['players'][4]['x']
 page.keyboard.down('ArrowDown');step(300);page.keyboard.up('ArrowDown')
 check('arrow movement',state()['players'][4]['y']>480)
 restart();page.keyboard.down('w');step(250);page.keyboard.up('w')
 check('WASD movement',state()['players'][4]['y']<440)
 restart();page.keyboard.down('w');page.keyboard.down('Shift');step(400)
 page.keyboard.up('w');page.keyboard.up('Shift');s=state()
 check('sprint moves and drains stamina',s['players'][4]['y']<400 and s['players'][4]['stamina']<.9,{'x':s['players'][4]['x'],'start':x,'stamina':s['players'][4]['stamina']})
 stamina=s['players'][4]['stamina'];step(200)
 check('stamina recovers',state()['players'][4]['stamina']>stamina)
 for button in ['x','right']:
  restart();page.mouse.move(482,330)
  if button=='x':page.keyboard.press('x')
  else:page.mouse.click(482,330,button='right')
  step(10);s=state();target=s['controlled']
  check(button+' pass launches',s['ball']['owner'] is None and s['ball']['kind']=='pass' and s['passes']==1)
  step(500);s=state()
  check(button+' pass reaches teammate',s['ball']['owner']==target,{'target':target,'owner':s['ball']['owner']})
 restart();page.mouse.move(1072,430);page.mouse.down();step(650)
 check('hold charges shot',page.evaluate('rooftop.input.charge')>.7)
 page.mouse.up();step(50);s=state()
 check('mouse shot rises toward goal',s['ball']['vx']>500 and s['ball']['z']>0 and s['shots'][0]==1)
 restart();page.keyboard.press('Space');step(100);s=state()
 check('quick shot toward goal',s['ball']['vx']>0 and s['shots'][0]==1)
 # Goal fixture: an open shooting lane, normal shot input and crossing detection.
 restart();setup("s.players[4].x=960;s.players[4].y=421;s.players[5].y=510;s.players[5].cooldown=2;")
 page.mouse.move(1100,421);page.mouse.down();step(80);page.mouse.up();step(330);s=state()
 check('goal physics updates score and banner',s['mode']=='goal' and s['score']==[1,0],s['score'])
 check('goal synthesizes cheer and particles',s['audioEvents']['cheer']>0 and page.evaluate('rooftop.state.particles.length')>0)
 check('audio graph running',page.evaluate("rooftop.audio.ctx.state==='running'"))
 step(2800);s=state()
 check('conceding team kickoff reset',s['mode']=='play' and s['ball']['owner']==9 and abs(s['ball']['x']-600)<25)
 # Keeper fixture: low shot meets keeper; save uses normal ball collision.
 restart();setup("Object.assign(s.ball,{owner:null,x:1000,y:459,z:0,vx:500,vy:0,vz:0,lock:0,kind:'shot'});s.players[5].cooldown=0;")
 step(80);s=state()
 check('keeper dives and parries',s['players'][5]['dive']>0 and s['ball']['vx']<0 and page.evaluate('rooftop.state.saves[1]')==1)
 # Arcade pressing: continuous contact steals possession.
 restart();setup("s.players[9].x=609;s.players[9].y=459;s.players[9].cooldown=0;s.players[4].cooldown=0;")
 step(300);check('opponent pressing wins ball',state()['ball']['lastTeam']==1)
 restart();setup("s.players[4].x=1059;s.players[4].y=430;")
 step(10);check('dribble over goal line scores',state()['score']==[1,0])
 restart();page.keyboard.press('p');t=state()['time'];step(500)
 check('pause stops clock',state()['mode']=='pause' and state()['time']==t)
 page.keyboard.press('x');page.keyboard.press('Space');page.keyboard.press('p');step(20)
 check('paused input does not leak',state()['passes']==0 and state()['shots']==[0,0])
 page.keyboard.press('h');step(50);check('help pauses',state()['mode']=='pause' and state()['help'])
 page.keyboard.press('Enter');step(10);check('help resumes',state()['mode']=='play' and not state()['help'])
 page.keyboard.press('Escape');check('escape pauses',state()['mode']=='pause')
 page.keyboard.press('Enter');page.keyboard.press('m');check('mute',state()['muted'])
 page.keyboard.press('m');check('unmute',not state()['muted'])
 # Entire 120-second simulation, including any goal celebration stoppages.
 restart();step(125000);s=state()
 check('full 2-minute match ends',s['mode']=='end' and s['time']==0,{'mode':s['mode'],'time':s['time'],'score':s['score']})
 page.screenshot(path=str(ROOT/'artifacts'/'played-full-time.png'))
 page.mouse.click(600,570);step(0)
 check('result restart button',state()['mode']=='play' and state()['score']==[0,0] and state()['time']==120)
 # Unmodified match state: a complete passing move must be able to score.
 page.set_viewport_size({'width':1280,'height':720})
 page.goto('http://127.0.0.1:8765/');page.wait_for_function('window.rooftop !== undefined');step(0)
 page.keyboard.press('Enter');page.mouse.move(482,330);page.keyboard.press('x');step(500)
 page.keyboard.down('d');page.keyboard.down('Shift');step(1900)
 page.keyboard.up('d');page.keyboard.up('Shift')
 page.mouse.move(1100,426);page.mouse.down();step(300);page.mouse.up();step(1300)
 s=state();check('normal passing move scores without state fixtures',s['score'][0]==1 and s['passes']==1 and s['shots'][0]==1,{'score':s['score'],'passes':s['passes'],'shots':s['shots']})
 page.set_viewport_size({'width':1200,'height':800})
 for name in ['1-start','2-play','3-end']:
  page.goto('http://127.0.0.1:8765/?shot='+name)
  page.wait_for_function('window.rooftop !== undefined');step(0)
  page.screenshot(path=str(ROOT/'screenshots'/f'{name}.jpg'),type='jpeg',quality=88)
  s=state()
  if name=='1-start':check('cover fixture',s['score']==[0,0] and s['time']==120 and s['ball']['x']==600 and len(s['players'])==10)
  if name=='2-play':check('action fixture',s['mode']=='goal' and s['score'][0]>0)
  if name=='3-end':check('result fixture',s['mode']=='end' and s['time']==0)
 check('zero console/page errors',not errors,errors)
 check('zero external network requests',not external,external)
 report={'browser':browser.version,'viewport':[1200,800],'checks':checks,'errors':errors,'externalRequests':external}
 (ROOT/'artifacts'/'playtest.json').write_text(json.dumps(report,indent=2)+'\n')
 print(json.dumps(report,indent=2));browser.close()
