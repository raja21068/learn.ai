from pathlib import Path
from playwright.sync_api import sync_playwright
from _browser import launch_browser
import re,json
root=Path(__file__).resolve().parent.parent
html=(root/'index.html').read_text()
scripts=re.findall(r'<script src="(assets/[^\"]+\.js)"',html)
clean=re.sub(r'<script\b[^>]*>.*?</script>','',html,flags=re.S|re.I)
with sync_playwright() as p:
 b=launch_browser(p); tab=b.new_page(viewport={'width':1200,'height':800}); errors=[]
 tab.on('pageerror',lambda e:errors.append(str(e)));tab.route('https://**',lambda r:r.abort())
 tab.set_content(clean);tab.evaluate('''() => {const v={};Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>v[k]??null,setItem:(k,x)=>v[k]=String(x)}})}''')
 for name in scripts:tab.add_script_tag(content=(root/name).read_text())
 def go(path):
  tab.evaluate('(path)=>location.hash=path',path);tab.wait_for_timeout(100)
 go('#/learning-os');tab.locator('#os-goal select[name=goal]').select_option('AI engineering');tab.locator('#os-goal select[name=minutes]').select_option('10');tab.locator('#os-goal button').click();assert 'Budget: 10 minutes' in tab.locator('.os-shell').inner_text()
 go('#/learning-os/topic/values');tab.locator('#os-next').click();assert 'STEP 2' in tab.locator('.os-trace').inner_text()
 tab.locator('[data-stage=predict]').first.click();tab.locator('#os-hint').click();assert 'Trace' in tab.locator('[role=status]').inner_text();tab.locator('#os-answer input').fill('7');tab.locator('#os-answer button').click();assert 'Correct' in tab.locator('[role=status]').inner_text()
 tab.locator('[data-stage=transfer]').click();tab.locator('#os-answer input').fill('3');tab.locator('#os-answer button').click();assert 'First attempt: Correct' in tab.locator('[role=status]').inner_text()
 go('#/learning-os/map');assert 'Transfer item passed' in tab.locator('.os-map').inner_text()
 go('#/learning-os/journal');tab.locator('textarea').fill('Track assignment order');tab.locator('#os-note button').click();assert 'Track assignment order' in tab.locator('.os-shell').inner_text()
 go('#/learning-os/projects');f=tab.locator('[data-project=expenses]');f.locator('input').first.check();f.locator('textarea').fill('Manual example');f.locator('button').click();assert tab.locator('[data-project=expenses] input').first.is_checked()
 go('#/learning-os');tab.set_viewport_size({'width':390,'height':844});assert tab.evaluate('document.documentElement.scrollWidth <= innerWidth+1');assert not errors,errors
 print('PASS integrated browser: goals, worked example, hint, answer, transfer, skill map, journal, project and mobile layout');b.close()
