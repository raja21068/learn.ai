"""Authored V2 items and module assignments. Run after build_foundations.py."""
import json, pathlib
root=pathlib.Path(__file__).resolve().parents[1]
# id | new recovery problem | answer | rationale | day-7 retrieval problem | answer | rationale
raw='''algorithms|A ticket machine charges 4 per ride plus a fixed 2 fee. Five rides cost what?|22|Multiply rides by price before adding the fee.|A warehouse packs 7 boxes with 6 items each and discards 3. How many remain?|39|7 times 6 minus 3.
values|x=3; y=x+4; x=9. What is y?|7|Reassigning x does not recompute y.|a=2; b=a; a=a+5. What is b?|2|b was assigned the original value.
arithmetic|A 29-minute timer is split into 6-minute blocks. How many minutes remain?|5|29 modulo 6 is 5.|A 41-unit order uses packs of 8. How many full packs?|5|Integer division gives 5.
boolean|An account is unlocked only if verified AND not suspended. Verified=True, suspended=True. Unlocked?|False|The suspension condition makes the conjunction false.|What is (3<4) and not (2==2)?|False|The second operand is false.
branches|Rules: n<0 gives -1, n==0 gives 0, otherwise 1. For n=0?|0|The second condition matches exactly.|First test n>=20, then n>=10; outputs A,B,C. For n=19, output?|B|The first condition fails but the second matches.
ranges|How many values are produced by range(1,10,3)?|3|Values are 1,4,7; stop is excluded.|What is the last value of range(0,11,4)?|8|The next value 12 exceeds the stop.
accumulators|Count odd values in [2,5,7,8,11].|3|5,7,11 satisfy the predicate.|Sum only the positive values in [-2,5,0,3,-1].|8|The qualifying values are 5 and 3.
while|n=20; while n>3: n-=4. Final n?|0|20,16,12,8,4,0; then stop.|n=1; while n<13: n*=3. Final n?|27|1,3,9,27 crosses the threshold.
functions|f(x)=2*x+1. What is f(f(2))?|11|f(2)=5, then f(5)=11.|f(x) returns x-2. What is f(10)+f(3)?|9|8 plus 1.
scope|x=10; f(x) returns x+1. After f(2), what is the outer x?|10|The parameter is local.|g(x)=x*2; f(x)=g(x)+3. What is f(5)?|13|g(5)=10, plus 3.
contracts|clamp(x,lo,hi) bounds x to the interval. clamp(-4,0,8)?|0|Values below the lower bound become the lower bound.|clamp(12,2,9) returns what?|9|The upper bound applies.
tests|A sum function fails only when the list is empty. What is the expected sum of []?|0|Zero is the identity for addition.|A minimum function must handle negative values. Expected min(-9,-2)?|-9|The more negative number is smaller.
lists|xs=[4,6,9]; xs[1]=2. What is xs[-1]?|9|Changing index 1 leaves the last element unchanged.|What is [8,3,5,2][-2]?|5|Index -2 is the penultimate position.
strings|What is "network"[1:4]?|etw|Indices 1 through 3 are selected.|What is "planet"[::2]?|pae|Positions 0,2,4.
dictionaries|Counts start {"a":2,"b":1}. Add 1 to a, then 2 to b. What is count b?|3|1 plus 2.|Count occurrences of x in [x,y,x,z,x].|3|Update x three times.
sets|How many unique values in [2,2,4,1,4,1,9]?|4|The distinct values are 1,2,4,9.|How many members in {1,4,7} & {4,7,9}?|2|Only 4 and 7 overlap.
linear-search|In [4,9,2,9], first index of 9?|1|Stop on the first match.|Search [2,4,6] for 5. How many comparisons if not found?|3|All elements must be checked.
binary-search|Sorted [2,4,6,8,10], target 2. First midpoint index is 2. New hi index?|1|Discard midpoint and larger values.|Sorted [1,4,7,10,13], target 13. First midpoint index 2. New lo?|3|Discard midpoint and smaller values.
sorting|Insert 6 into sorted [2,4,9]. New index of 6?|2|Shift 9 right, insert after 4.|Insert 0 into sorted [2,3,5]. New index?|0|All existing values are larger.
complexity|A nested loop runs 4 times outside and 7 inside each time. Body count?|28|Multiply iteration counts.|If n=6, how many body executions for two consecutive loops of n each?|12|Sequential costs add.
stacks|Push A,B,C; pop twice. Top (uppercase)?|A|Last in, first out.|Push X,Y; pop; push Z. Top (uppercase)?|Z|The last pushed item remains at the top.
queues|Enqueue A,B,C; dequeue twice. Front (uppercase)?|C|First in, first out.|Enqueue X,Y; dequeue; enqueue Z. Front (uppercase)?|Y|Y entered before Z.
recursion|f(0)=0; f(n)=n+f(n-1). What is f(5)?|15|Sum integers 1 through 5.|f(0)=1; f(n)=3*f(n-1). What is f(3)?|27|Three recursive multiplications by 3.
graphs|Directed edges A→B, A→C, B→D, C→D. Distance A to D in edges?|2|Both paths take two edges.|Directed A→B, B→C, A→C. Shortest distance A to C?|1|The direct edge is shortest.
binary|Convert 11101 from binary to decimal.|29|16+8+4+1.|Convert 10011 from binary to decimal.|19|16+2+1.
bits|What is decimal 13 & 5?|5|1101 AND 0101 equals 0101.|What is decimal 4 ^ 4?|0|XOR cancels identical set bits.
references|a=[2]; b=a; b.append(8). Length of a?|2|a and b refer to the same list.|a=[3,4]; b=a.copy(); b.append(5). Length of a?|2|The shallow copy has a separate outer list.
precision|A price is 125 cents and quantity is 3. Total cents?|375|Integer cents avoid unnecessary floating-point conversion.|Is abs(2.09-2.0)<0.05 True or False?|False|The gap 0.09 exceeds tolerance.
validation|A parser accepts ASCII digits only. Is "12a" accepted? yes/no.|no|It contains a non-digit.|ASCII digit parser: is "007" accepted? yes/no.|yes|Every character is an ASCII digit.
exceptions|A safe converter returns None when int conversion fails. Input "abc" returns what?|None|Conversion raises ValueError.|A safe division returns None for zero denominator. For 9/0?|None|Division by zero is handled explicitly.
records|JSON {"users":[{"id":2},{"id":8}]}. Number of users?|2|The array contains two records.|JSON {"x":{"y":7}}. Value of x.y?|7|Follow both keys.
text-data|CSV scores are 10, 5, 2. How many records after the header?|3|Each data row is one record.|CSV quantity column values 3,4,6. Sum?|13|Add all three quantities.
objects|Counter starts at 7. Decrement by 2, increment by 4. Final state?|9|7-2+4.|Counter starts at 1; increment twice by 3. Final state?|7|Both method calls update the same object.
interfaces|tax(total) returns 2 for total >=10, otherwise 0. bill adds tax to 12. Result?|14|Separate the tax computation from total.|subtotal([2,4,5]) returns sum; shipping is 3. Bill?|14|11 plus shipping.
invariants|Stock 5, remove 2, then reject removal of 4. Final stock?|3|Rejected transitions preserve state.|Stock 2; add 5, remove 7. Final stock?|0|Zero is allowed by nonnegative-stock invariant.
versioning|Old a=1,b=2; new a=1,b=2,c=3. How many added files?|1|Only c is new.|Old a=1,b=2,c=3; new a=1,c=4. How many removed files?|1|Only b was removed.
statistics|Median of [0,2,4,100]?|3|Average the two middle values.|Mean of [2,4,6,8]?|5|Sum 20 divided by 4.
sampling|Population [1,3,5,7]; selected [5,7]. Sample mean minus population mean?|2|6 minus 4.|Population [0,2,4,6]; selected [0,2]. Sample mean minus population mean?|-2|1 minus 3.
classifiers|Actual [1,0,0,1], predicted [1,1,0,0]. Accuracy as decimal?|0.5|Two of four predictions match.|Actual [1,1,0,0,1], predicted [1,0,0,0,1]. Correct count?|4|Only the second prediction differs.
evaluation|Train IDs {2,4,6}, test IDs {1,3,5}. Overlap count?|0|The sets are disjoint.|Train {1,2,3}, test {2,3,4,5}. Overlap count?|2|IDs 2 and 3 appear in both.
aggregation|Rows A:4,B:3,A:-1. Total A?|3|4 minus 1.|Rows X:2,Y:7,X:5,Y:1. Total Y?|8|7 plus 1.
ranking|Scores C=8,A=8,B=9. Highest score first, then name ascending. First name?|B|Score 9 wins before tie-breaking.|Scores C=4,A=4,B=1. Highest score first, ties by name. First name?|A|A sorts ahead of C.
pipelines|ASCII digit-only inputs ["2","x","5","-3","0"]. Accepted count?|3|2,5,0 are valid.|ASCII digit-only inputs ["7"," 4","8x","0"]. Rejected count (no trimming)?|2|Spaces and letters are invalid.
transfer-project|Rows A:2,B:5,A:5. Highest total category?|A|A totals 7; B totals 5.|Rows Z:3,A:1,A:2. Highest total, ties alphabetical?|A|Both total 3, so A wins.'''
items={}
for line in raw.splitlines():
    k,q,a,why,q2,a2,why2=line.split('|')
    items[k]={'recover2':{'id':k+'-recover2','q':q,'a':a,'why':why},'review2':{'id':k+'-review2','q':q2,'a':a2,'why':why2}}
# Independent module problem sets. Expected results are public; implementations remain in authoring source.
sets=[]; refs={}
def task(id,module,title,spec,starter,ref,cases,preserve=True):
    name=starter.split('def ')[1].split('(')[0]; ns={};exec(ref,ns)
    import copy
    c=[]
    for args,expected in cases:
        actual=ns[name](*copy.deepcopy(args));assert actual==expected,(id,args,actual,expected)
        c.append({'args':args,'expected':expected,'expected_type':type(expected).__name__})
    sets.append({'id':id,'module':module,'title':title,'lab':{'name':name,'spec':spec,'starter':starter+'\n    pass\n','cases':c,'preserve_args':preserve}});refs[id]=ref

task('set-thinking','thinking','Shared transport invoice','Return [total, each, remainder] for n passengers sharing distance × rate plus fee. Inputs nonnegative integers; n>0. each is integer quotient, remainder is unpaid balance.', 'def invoice(distance, rate, fee, n):','def invoice(distance,rate,fee,n):\n t=distance*rate+fee\n return [t,t//n,t%n]',[([7,3,2,4],[23,5,3]),([0,5,0,1],[0,0,0]),([8,2,4,5],[20,4,0]),([1,1,0,3],[1,0,1]),([13,7,2,6],[93,15,3])])
task('set-control','control','Battery charging timeline','Given starting charge, a positive increment and target, return the number of steps and final charge [steps, charge]. If already at target return zero steps.', 'def charge(start, increment, target):','def charge(start,increment,target):\n n=0\n while start<target:\n  start+=increment; n+=1\n return [n,start]',[([2,3,10],[3,11]),([10,2,10],[0,10]),([15,1,10],[0,15]),([0,4,8],[2,8]),([1,1,9],[8,9])])
task('set-functions','functions','Validated shipping calculator','Return None for negative weight or subtotal. Otherwise return subtotal plus shipping: 0 if subtotal >=100, else 5 for weight <=2, else 10. Implement and test helpers if useful.', 'def checkout(weight, subtotal):','def checkout(weight,subtotal):\n if weight<0 or subtotal<0:return None\n return subtotal+(0 if subtotal>=100 else 5 if weight<=2 else 10)',[([-1,5],None),([1,-1],None),([2,99],104),([3,99],109),([9,100],100),([0,0],5)])
task('set-collections','collections','Library lending summary','Given a list of borrower names, return a dictionary with counts of each borrower. Names are case sensitive; empty list gives {}.', 'def loans(names):','def loans(names):\n d={}\n for x in names:d[x]=d.get(x,0)+1\n return d',[([[]],{}),([['Ada','Lin','Ada']],{'Ada':2,'Lin':1}),([['a','A','a']],{'a':2,'A':1}),([['x']],{'x':1}),([['z','z','z','a']],{'z':3,'a':1})])
task('set-algorithms','algorithms','Find the earliest available slot','Given a sorted list of start times, return the first index whose value is >= requested time, or -1. Explain how binary search can avoid checking every slot; tests grade results, not asymptotic complexity.', 'def earliest_slot(times, requested):','def earliest_slot(times,requested):\n lo,hi=0,len(times)\n while lo<hi:\n  m=(lo+hi)//2\n  if times[m]<requested:lo=m+1\n  else:hi=m\n return lo if lo<len(times) else -1',[([[],5],-1),([[1,4,4,8],4],1),([[3,5,9],1],0),([[3,5,9],10],-1),([[3,5,9],6],2),([[2],2],0)])
task('set-structures','structures','Balanced bracket validator','Given a string containing only ()[]{}, return whether opening and closing brackets are properly nested and matched. Empty string is valid.', 'def balanced(text):','def balanced(text):\n s=[]; pairs={")":"(","]":"[","}":"{"}\n for x in text:\n  if x in "([{":s.append(x)\n  elif not s or s.pop()!=pairs[x]:return False\n return not s',[([''],True),(['([]{})'],True),(['([)]'],False),([')'],False),(['(('],False),(['{}[]()'],True)])
task('set-representation','representation','Permission update','A nonnegative integer mask encodes permissions. Given masks grant and revoke, return the updated value. Grant first, then revoke; revocation wins on overlap.', 'def permissions(mask, grant, revoke):','def permissions(mask,grant,revoke):\n return (mask|grant)&~revoke',[([0,5,0],5),([7,0,2],5),([0,3,1],2),([8,2,8],2),([15,15,15],0)])
task('set-systems','systems','Parse sensor records','Given strings of ASCII digits or invalid strings, return {"valid": list of parsed nonnegative integers, "rejected": count}. Empty string is invalid; do not strip spaces.', 'def sensor_records(rows):','def sensor_records(rows):\n v=[]; r=0\n for x in rows:\n  if x and x.isascii() and x.isdigit():v.append(int(x))\n  else:r+=1\n return {"valid":v,"rejected":r}',[([[]],{'valid':[],'rejected':0}),([['1','x','007']],{'valid':[1,7],'rejected':1}),([['','-1',' 2','0']],{'valid':[0],'rejected':3}),([['٣','4']],{'valid':[4],'rejected':1}),([['2','2']],{'valid':[2,2],'rejected':0})])
task('set-engineering','engineering','Inventory state machine','Given nonnegative initial stock and signed integer changes, apply each change only if stock remains nonnegative. Return [final stock, rejected changes count].', 'def inventory(stock, changes):','def inventory(stock,changes):\n rejected=0\n for x in changes:\n  if stock+x<0:rejected+=1\n  else:stock+=x\n return [stock,rejected]',[([3,[-4,2,-5]],[0,1]),([0,[]],[0,0]),([0,[-1,-2]],[0,2]),([2,[-2,0,3]],[3,0]),([5,[4,-10,-1]],[8,1])])
task('set-data','data','Evaluate binary predictions','Given equally long lists of binary labels, return [TP, TN, FP, FN]. Positive label is 1. Empty inputs return four zeros.', 'def confusion(actual, predicted):','def confusion(actual,predicted):\n tp=tn=fp=fn=0\n for a,p in zip(actual,predicted):\n  if a==p==1:tp+=1\n  elif a==p==0:tn+=1\n  elif p==1:fp+=1\n  else:fn+=1\n return [tp,tn,fp,fn]',[([[],[]],[0,0,0,0]),([[1,0,1,0],[1,0,0,1]],[1,1,1,1]),([[1,1],[1,1]],[2,0,0,0]),([[0,0],[1,1]],[0,0,2,0]),([[1,0,0],[0,0,0]],[0,2,0,1])])
task('set-capstone','capstone','Tournament standings','Rows are [team, integer points] (negative allowed). Sum points per team, return list of [team,total] ordered by total descending then team ascending. Empty rows return [].', 'def standings(rows):','def standings(rows):\n d={}\n for k,v in rows:d[k]=d.get(k,0)+v\n return [[k,v] for k,v in sorted(d.items(),key=lambda kv:(-kv[1],kv[0]))]',[([[]],[]),([[['B',3],['A',3],['B',-1]]],[['A',3],['B',2]]),([[['Z',5],['A',5]]],[['A',5],['Z',5]]),([[['A',-3],['B',-1]]],[['B',-1],['A',-3]]),([[['K',2],['K',4]]],[['K',6]])])
# Keep supplementary source distinct to avoid overwriting V1 generator output.
extra={'items':items,'sets':sets}
(root/'assets/foundations-v2-data.js').write_text('/* Authored V2 supplement. */\n(function(root){const extra='+json.dumps(extra,ensure_ascii=False,separators=(',',':'))+';if(typeof module==="object"&&module.exports)module.exports=extra;if(root)root.FoundationV2Data=extra;})(typeof window==="undefined"?null:window);\n',encoding='utf8')
print(f'Generated {len(items)*2} additional items; {len(sets)} problem sets, {sum(len(x["lab"]["cases"]) for x in sets)} cases.')
