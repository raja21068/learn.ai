"""Execute the worker's Python test harness natively against authoring references.
This tests the grading logic, not CDN loading or the JS-to-Pyodide bridge.
"""
from pathlib import Path
import ast,json,re,runpy,subprocess
root=Path(__file__).resolve().parent.parent
source=(root/'tools/build_foundations.py').read_text()
refs={}
for x in ast.walk(ast.parse(source)):
    if isinstance(x,ast.Call) and isinstance(x.func,ast.Name) and x.func.id in ('lesson','project'):
        refs[ast.literal_eval(x.args[0])]=ast.literal_eval(x.args[15 if x.func.id=='lesson' else 7])
raw=(root/'assets/foundations-data.js').read_text()
data=json.loads(raw.split('const data=',1)[1].split(';if(typeof module',1)[0])
extra=runpy.run_path(str(root/'tools/build_foundations_v2.py'))
refs.update(extra['refs'])
# Match browser JSON serialization, notably integral-valued floats.
wire=subprocess.check_output(['node','-e','const E=require("./assets/foundations-engine.js"); console.log(JSON.stringify(E.data))'],cwd=root,text=True)
data=json.loads(wire)
harness=re.search(r'py\.runPython\(`\n(.*?)\n`\)',(root/'assets/foundations-worker.js').read_text(),re.S).group(1)
def run(code,lab):
    ns={'__foundation_code':code,'__foundation_lab':json.dumps(lab)}
    exec(harness.rsplit('json.dumps(__results)',1)[0],ns)
    return ns['__results']
count=0
for t in data['lessons']+data['projects']+data['sets']:
    lab=t['lab']; results=run(refs[t['id']],lab)
    assert all(r['passed'] for r in results),(t['id'],results)
    count+=len(results)
# Verify bad return type, wrong output and mutation are rejected.
lab=data['lessons'][0]['lab'];assert not any(r['passed'] for r in run('def order_total(price,quantity,shipping): return True',lab))
assert not all(r['passed'] for r in run('def order_total(price,quantity,shipping): return 0',lab))
lab=next(t['lab'] for t in data['lessons'] if t['id']=='references')
assert not any(r['passed'] for r in run('def append_copy(xs,value):\n    xs.append(value)\n    return xs',lab))
# Large integer comparisons must not permit an off-by-one through relative tolerance.
assert not run('def f(): return 1000000001',{'name':'f','cases':[{'args':[],'expected':1000000000,'expected_type':'int'}]})[0]['passed']
assert not run('def f(): return [True]',{'name':'f','cases':[{'args':[],'expected':[1],'expected_type':'list'}]})[0]['passed']
print(f'PASS: native worker grading logic, {len(refs)} reference functions, {count} cases; wrong output, wrong type and mutation rejected')
