"""Browser integration using a deterministic mock for the external Python runtime. Real Python grading logic tested separately."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from _browser import launch_browser
import re
root=Path(__file__).resolve().parent.parent
html=(root/'index.html').read_text()
scripts=re.findall(r'<script src="(assets/[^\"]+\.js)"',html)
# Retain CSS and lazy-scripts JSON; only remove executable scripts.
clean=re.sub(r'<script\b[^>]*>.*?</script>','',html,flags=re.S|re.I)
with sync_playwright() as p:
 b=launch_browser(p); page=b.new_page(viewport={'width':1440,'height':900});page.set_default_timeout(5000);errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)));page.route('https://**',lambda r:r.abort())
 page.set_content(re.sub(r"<link\b[^>]*>","",clean,flags=re.I),wait_until="domcontentloaded")
 page.evaluate('''() => {const v={};Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>v[k]??null,setItem:(k,x)=>v[k]=String(x)}});window.Worker=class{constructor(){} terminate(){} postMessage(v){setTimeout(()=>this.onmessage({data:{type:'ready'}}),10);setTimeout(()=>this.onmessage({data:{type:'result',results:v.lab.cases.map(x=>({passed:true,actual:JSON.stringify(x.expected),detail:''}))}}),30)}}}''')
 for css in re.findall(r'<link rel="stylesheet" href="(assets/[^"]+\.css)"',html):page.add_style_tag(content=(root/css).read_text())
 for name in scripts:page.add_script_tag(content=(root/name).read_text())
 def go(path):
  page.evaluate('(p)=>location.hash=p',path);page.wait_for_timeout(50);page.locator('.fd-shell').wait_for()
 go('#/foundations');assert 'Algorithms and decomposition' in page.locator('.fd-primary').inner_text();page.locator('#fd-settings select[name=goal]').select_option('AI and data science');page.locator('#fd-settings button').click();assert 'AI and data science'==page.locator('#fd-settings select[name=goal]').input_value()
 go('#/foundations/map');assert page.locator('.fd-skill').count()==44
 go('#/foundations/diagnostic');page.locator('#fd-diagnostic input').fill('5');page.locator('#fd-diagnostic button').click();assert '1/11 answered' in page.locator('.fd-panel').inner_text()
 go('#/foundations/lesson/algorithms');page.locator('#fd-next').click();assert 'STEP 2 OF 3' in page.locator('.fd-trace').inner_text()
 go('#/foundations/lesson/algorithms/transfer');assert 'Complete the prediction' in page.locator('#fd-activity').inner_text()
 go('#/foundations/lesson/algorithms/predict');page.locator('#fd-hint').click();assert 'inputs' in page.locator('.fd-feedback').inner_text();page.locator('#fd-answer input[name="answer"]').fill('20');page.locator('#fd-answer button.fd-button').first.click();assert 'Correct' in page.locator('.fd-feedback').inner_text()
 go('#/foundations/lesson/algorithms/debug');page.locator('#fd-answer input[name="answer"]').fill('*');page.locator('#fd-answer button.fd-button').first.click();assert 'Correct' in page.locator('.fd-feedback').inner_text()
 go('#/foundations/lesson/algorithms/lab');page.locator('textarea.fd-code').fill('def order_total(price,quantity,shipping): return price*quantity+shipping');page.locator('[data-run]').click();page.wait_for_timeout(150);assert '4/4 public tests passed' in page.locator('[data-result]').inner_text()
 go('#/foundations/lesson/algorithms/transfer');page.locator('#fd-answer input[name="answer"]').fill('26');page.locator('#fd-answer button').click();assert 'Recorded first response: Correct' in page.locator('.fd-feedback').inner_text()
 go('#/foundations');assert 'Values, names and assignment' in page.locator('.fd-primary').inner_text()
 go('#/foundations/lesson/algorithms/reflect');page.locator('textarea').fill('Check the fee after multiplication.');page.locator('#fd-reflect button').click();page.wait_for_timeout(100);assert 'Check the fee after multiplication' in page.locator('.fd-shell').inner_text()
 go('#/foundations/projects');assert page.locator('.fd-module').count()==4
 go('#/foundations/project/model-eval');page.locator('[data-run]').click();page.wait_for_timeout(150);assert '4/4 public tests passed' in page.locator('[data-result]').inner_text();page.locator('#fd-milestones input').first.check();page.locator('#fd-milestones textarea').fill('My example');page.locator('#fd-milestones button').click();go('#/foundations/projects');go('#/foundations/project/model-eval');assert page.locator('#fd-milestones input').first.is_checked();assert page.locator('#fd-milestones textarea').input_value()=='My example'
 go('#/foundations');(root/'docs'/'images').mkdir(exist_ok=True);page.screenshot(path=str(root/'docs'/'images'/'foundations-dashboard.png'),full_page=True)
 go('#/foundations/lesson/recursion');page.locator('.fd-sim [data-next]').click();assert 'STATE 2/' in page.locator('.fd-sim-view').inner_text();page.screenshot(path=str(root/'docs'/'images'/'foundations-lesson.png'),full_page=True)
 # V2 assessment, memory and simulation regression.
 go('#/foundations/sets');assert page.locator('.fd-module').count()==11
 go('#/foundations/set/set-thinking');page.locator('textarea.fd-code').fill('def invoice(distance, rate, fee, n):\n    t=distance*rate+fee\n    return [t,t//n,t%n]')
 page.locator('[data-assistance]').check();page.locator('[data-run]').click();page.wait_for_timeout(150);assert '5/5 public tests passed' in page.locator('[data-result]').inner_text();assert 'First run: passed' in page.locator('#fd-set-evidence').inner_text()
 page.locator('#fd-set-reflect input').first.check();page.locator('#fd-set-reflect textarea').fill('The remainder handles indivisible totals.');page.locator('#fd-set-reflect button').click()
 # Capture the generated Blob without relying on the browser's download manager.
 page.evaluate("""() => {window.__localScript=null;const original=URL.createObjectURL;URL.createObjectURL=b=>{b.text().then(x=>window.__localScript=x);return original.call(URL,b)};HTMLAnchorElement.prototype.click=function(){};}""")
 page.locator('[data-local]').click();page.wait_for_function('window.__localScript !== null')
 import subprocess,tempfile
 with tempfile.TemporaryDirectory() as temp:
  script=Path(temp)/'local_test.py';script.write_text(page.evaluate('window.__localScript'));assert 'Public tests passed' in subprocess.check_output(['python',str(script)],text=True,timeout=5)
 page.screenshot(path=str(root/'docs'/'images'/'foundations-v2-assignment.png'),full_page=True)
 go('#/foundations/sets');go('#/foundations/set/set-thinking');assert page.locator('#fd-set-reflect input').first.is_checked();assert 'indivisible' in page.locator('#fd-set-reflect textarea').input_value()
 go('#/foundations/calendar');assert page.locator('.fd-calendar-row').count()==3;assert 'Somewhat sure' in page.locator('.fd-calibration').nth(1).inner_text();assert '1/1 correct' in page.locator('.fd-calibration').nth(1).inner_text()
 page.screenshot(path=str(root/'docs'/'images'/'foundations-v2-calendar.png'),full_page=True)
 # Inject test-only dates, preserve existing first transfer result, check scheduled recall routing.
 page.evaluate("""() => {const key='learnai-foundations-v1',s=JSON.parse(localStorage.getItem(key));s.skills.algorithms.reviewDue=Date.now()-1000;s.skills.algorithms.review2Due=Date.now()-1000;localStorage.setItem(key,JSON.stringify(s));}""")
 go('#/foundations/lesson/algorithms/review2');assert 'Worked example' in page.locator('#fd-activity').inner_text()
 go('#/foundations/lesson/algorithms/review');page.locator('#fd-answer input[name="answer"]').fill('21');page.locator('#fd-answer button').click();assert 'Recorded first response: Correct' in page.locator('.fd-feedback').inner_text()
 page.evaluate("""() => {const key='learnai-foundations-v1',s=JSON.parse(localStorage.getItem(key));s.skills.algorithms.review2Due=Date.now()-1000;localStorage.setItem(key,JSON.stringify(s));}""")
 go('#/foundations/lesson/algorithms/review2');page.locator('#fd-answer input[name="answer"]').fill('39');page.locator('#fd-answer button').click();assert 'Recorded first response: Correct' in page.locator('.fd-feedback').inner_text()
 # Recovery path after two unsuccessful responses, simulated prior lab run.
 page.evaluate("""() => {const key='learnai-foundations-v1',s=JSON.parse(localStorage.getItem(key)),E=window.FoundationEngine,t=E.byId.values;for(const k of ['predict','debug'])E.record(s,t.id,k,t.items[k].a);E.recordLab(s,t.id,t.lab.cases.map(()=>({passed:true})));E.record(s,t.id,'transfer','wrong');E.record(s,t.id,'recover','wrong');localStorage.setItem(key,JSON.stringify(s));}""")
 go('#/foundations/lesson/values/recover2');assert 'Second alternative recovery exercise' in page.locator('#fd-activity').inner_text();page.locator('#fd-answer input[name="answer"]').fill('7');page.locator('#fd-answer button').click();assert 'Recorded first response: Correct' in page.locator('.fd-feedback').inner_text()
 # 44 live UI mounts, not just computational-model tests.
 ids=page.evaluate('window.FoundationEngine.data.lessons.map(x=>x.id)')
 for id in ids:
  go('#/foundations/lesson/'+id+'/learn');assert page.locator('.fd-sim').count()==1,id
  if page.locator('.fd-sim [data-next]').is_enabled():page.locator('.fd-sim [data-next]').evaluate('(el)=>el.click()');assert 'STATE 2/' in page.locator('.fd-sim-view').inner_text(),id
 go('#/foundations/lesson/graphs/learn');page.screenshot(path=str(root/'docs'/'images'/'foundations-v2-graph.png'),full_page=True)
 page.set_viewport_size({'width':390,'height':844});go('#/foundations');assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1');go('#/foundations/map');assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1');go('#/foundations/lesson/recursion/lab');assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1');go('#/foundations/sets');assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1');go('#/foundations/set/set-thinking');assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1');go('#/foundations/calendar');assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1');assert not errors,errors
 print('PASS: V1 and V2 browser routes, mock worker, downloaded native script, assessment, memory, recovery, 44 simulation mounts and mobile overflow');b.close()
