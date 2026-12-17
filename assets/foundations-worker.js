/* Runs the learner's own code in a disposable browser worker. Not a hardened sandbox. */
'use strict';
let busy=false;
self.onmessage=async e=>{
 if(busy)return; busy=true;
 try{
  const {code,lab}=e.data;
  if(typeof code!=='string'||code.length>30000||!lab||!Array.isArray(lab.cases))throw Error('Invalid exercise');
  importScripts('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');
  const py=await loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'});
  // Discard ordinary output to limit flooding. This is a convenience boundary, not a security boundary.
  py.setStdout({batched:()=>{}});py.setStderr({batched:()=>{}});
  self.postMessage({type:'ready'});
  py.globals.set('__foundation_code',code);py.globals.set('__foundation_lab',JSON.stringify(lab));
  const result=py.runPython(`
import json, copy, math
__lab=json.loads(__foundation_lab)
__results=[]
def __same(actual, expected):
    if isinstance(expected, bool) or expected is None: return type(actual) is type(expected) and actual == expected
    if type(expected) is int: return type(actual) in (int,float) and actual == expected
    if type(expected) is float: return type(actual) in (int,float) and math.isclose(actual,expected,rel_tol=1e-9,abs_tol=1e-12)
    if isinstance(expected,list): return type(actual) is list and len(actual)==len(expected) and all(__same(a,b) for a,b in zip(actual,expected))
    if isinstance(expected,dict): return type(actual) is dict and actual.keys()==expected.keys() and all(__same(actual[k],expected[k]) for k in expected)
    return type(actual) is type(expected) and actual==expected
for __case in __lab['cases']:
    __args=copy.deepcopy(__case['args']); __original=copy.deepcopy(__args)
    try:
        __ns={}; exec(__foundation_code,__ns)
        __actual=__ns[__lab['name']](*__args)
        __type=__case.get('expected_type')
        __type_ok=type(__actual).__name__==__type if __type else True
        __unchanged=not __lab.get('preserve_args') or __args==__original
        __ok=__type_ok and __same(__actual,__case['expected']) and __unchanged
        __results.append({'passed':__ok,'actual':repr(__actual)[:500],'detail':'Input was modified' if not __unchanged else ('Wrong return type' if not __type_ok else ('Output differs from expected' if not __ok else ''))})
    except Exception as __err:
        __results.append({'passed':False,'actual':'','detail':(type(__err).__name__+': '+str(__err))[:500]})
json.dumps(__results)
`);
  self.postMessage({type:'result',results:JSON.parse(result)});
 }catch(err){self.postMessage({type:'error',error:String(err).slice(0,600)})}
};
