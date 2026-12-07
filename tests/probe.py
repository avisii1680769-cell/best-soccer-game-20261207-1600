from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1200,'height':800})
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto('http://127.0.0.1:8765/')
 page.keyboard.press('Enter')
 page.keyboard.down('d'); page.keyboard.down('Shift'); page.wait_for_timeout(500)
 page.keyboard.up('d'); page.keyboard.up('Shift')
 print('movement',page.evaluate('render_game_to_text()'))
 page.keyboard.press('r');page.mouse.move(482,330);page.keyboard.press('x')
 page.wait_for_timeout(900)
 print('pass',page.evaluate('render_game_to_text()'))
 page.goto('http://127.0.0.1:8765/?shot=1-start');page.screenshot(path='artifacts/before.png')
 print('errors',errors)
 b.close()
