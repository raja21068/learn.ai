/* Evidence-based, deterministic planning. No inference of validated mastery. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./foundations-data.js'):root.FoundationsData,typeof module==='object'&&module.exports?require('./foundations-v2-data.js'):root.FoundationV2Data);if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.FoundationEngine=api;})(typeof window==='undefined'?null:window,function(data,extra){
'use strict';
for(const t of data.lessons)Object.assign(t.items,extra.items[t.id]||{});data.sets=extra.sets;
const DAY=86400000,KEY='learnai-foundations-v1', lessons=data.lessons, byId=Object.fromEntries(lessons.map(t=>[t.id,t]));
const goals=['Programming foundations','Build applications','AI and data science','Computer science research'];
const diagnosticIds=['values','arithmetic','boolean','ranges','functions','lists','dictionaries','linear-search','binary','statistics','classifiers'];
const initial=()=>({version:1,goal:goals[0],minutes:30,diagnostic:{},skills:{},projects:{},notes:{},drafts:{},problemSets:{},assistance:{}});
const read=storage=>{try{let v=JSON.parse(storage.getItem(KEY));if(v?.version===1&&v.skills&&v.projects&&v.diagnostic&&v.drafts&&v.notes){const out={...initial(),...v};for(const r of Object.values(out.skills))if(r.items?.transfer&&r.review2Due===undefined)r.review2Due=r.items.review?r.items.review.at+(r.items.review.correct?6:3)*DAY:r.items.transfer.at+7*DAY;return out;}}catch(_){}return initial()};
const save=(storage,s)=>{try{storage.setItem(KEY,JSON.stringify(s));return true}catch(_){return false}};
function skill(s,id){if(!byId[id])throw Error('Unknown skill');return s.skills[id]??(s.skills[id]={items:{},lab:null,reviewDue:null,delayDue:null,extraReviewDue:null,extraReviewDone:false});}
function normalize(v){return String(v).trim().replace(/−/g,'-')}
function correct(item,value){let a=normalize(item.a),b=normalize(value);if(!b)return false; if(/^-?\d+(\.\d+)?$/.test(a)&&/^-?\d+(\.\d+)?$/.test(b))return Number(a)===Number(b);if(['True','False','yes','no','AND','OR','None'].includes(a))return a.toLowerCase()===b.toLowerCase();return a===b;}
function isReady(s,id){const r=s.skills[id];return !!(r?.lab?.passed&&(r.items.transfer?.correct||r.items.recover?.correct||r.items.recover2?.correct));}
function record(s,id,kind,value,assisted=false,confidence=null,now=Date.now()){
 const t=byId[id],item=t?.items[kind];if(!item)throw Error('Unknown activity');const r=skill(s,id);
 const old=r.items[kind];if(old&&['transfer','recover','recover2','review','review2','delay'].includes(kind))return old;
 if(kind==='review'&&(!r.reviewDue||now<r.reviewDue))throw Error('Recall not due');
 if(kind==='review2'&&(!r.items.review||!r.review2Due||now<r.review2Due))throw Error('Second recall not due');
 if(kind==='recover2'&&(!r.items.recover||r.items.recover.correct||r.items.transfer?.correct))throw Error('Attempt unsuccessful recovery first');
 if(kind==='delay'&&(!r.delayDue||now<r.delayDue))throw Error('Delayed check not due');
 if(kind==='recover'&&(!r.items.transfer||r.items.transfer.correct))throw Error('Attempt transfer first');
 if(kind==='transfer'&&(!r.items.predict?.correct||!r.items.debug?.correct||!r.lab?.passed))throw Error('Complete guided practice and code lab first');
 const result={correct:correct(item,value),assisted:!!assisted,at:now,tries:(old?.tries||0)+1,firstCorrect:old?old.firstCorrect:correct(item,value),confidence:[1,2,3].includes(confidence)?confidence:null};
 r.items[kind]=result;
 if(kind==='transfer'){r.reviewDue=now+DAY;r.review2Due=now+7*DAY;r.delayDue=now+30*DAY;}
 if(kind==='review'){r.reviewDue=null;if(!result.correct){r.extraReviewDue=now+3*DAY;r.extraReviewDone=false;r.review2Due=now+3*DAY;}else r.review2Due=now+6*DAY;}
 if(kind==='review2'&&!result.correct){r.extraReviewDue=now+3*DAY;r.extraReviewDone=false;}
 return result;
}
function recordLab(s,id,results,assisted=false,now=Date.now()){
 const t=byId[id],p=data.projects.find(x=>x.id===id),set=data.sets.find(x=>x.id===id),lab=t?.lab||p?.lab||set?.lab;if(!lab)throw Error('Unknown lab');if(!Array.isArray(results)||results.length!==lab.cases.length||results.some(x=>typeof x.passed!=='boolean'))throw Error('Incomplete run');
 const holder=t?skill(s,id):(set?(s.problemSets[id]??(s.problemSets[id]={})):(s.projects[id]??(s.projects[id]={})));const old=holder.lab;const passed=results.every(x=>x.passed);holder.lab={passed:passed||!!old?.passed,lastPassed:passed,firstPassed:old?old.firstPassed:passed,firstAssisted:old?old.firstAssisted:!!assisted,attempts:(old?.attempts||0)+1,assisted:!!assisted,at:now,passedCount:results.filter(x=>x.passed).length,total:results.length};return holder.lab;
}
// Diagnostic uses a separate prompt in the UI, not the delayed-recall item.
const diagnosticItems={values:{q:'x=6; y=x-1; x=0. What is y?',a:'5'},arithmetic:{q:'What is 27 % 8?',a:'3'},boolean:{q:'What is (2==2) and (5<3)?',a:'False'},ranges:{q:'How many numbers in range(2,8)?',a:'6'},functions:{q:'f(x)=x*3; f(5) returns what?',a:'15'},lists:{q:'What is [3,8,1][0]?',a:'3'},dictionaries:{q:'d={"x":9}; what is d.get("z",2)?',a:'2'},'linear-search':{q:'First index of 4 in [7,8,4,4]?',a:'2'},binary:{q:'Decimal value of binary 10000?',a:'16'},statistics:{q:'Median of [5,9,1]?',a:'5'},classifiers:{q:'2 correct predictions out of 10: accuracy as decimal?',a:'0.2'}};
function baseline(s,id,value,now=Date.now()){if(!diagnosticIds.includes(id))throw Error('Invalid diagnostic');if(s.diagnostic[id])return s.diagnostic[id];return s.diagnostic[id]={correct:correct(diagnosticItems[id],value),at:now};}
function status(s,t,now=Date.now()){const r=s.skills[t.id];if(r?.delayDue&&now>=r.delayDue&&!r.items.delay)return '30-day check due';if(r?.reviewDue&&now>=r.reviewDue)return 'Recall due';if(r?.items.review&&r.review2Due&&now>=r.review2Due&&!r.items.review2)return 'Second recall due';if(r?.items.delay?.correct)return 'Delayed item passed';if(isReady(s,t.id))return 'Practice evidence met';if(r?.items.recover2&&!r.items.recover2.correct)return 'Recovery bank exhausted';if(r?.items.transfer)return 'Revisit and recover';if(r&&Object.keys(r.items).length||r?.lab)return 'In progress';return 'Not assessed';}
function plan(s,now=Date.now()){
 const due=[];for(const t of lessons){const r=s.skills[t.id];if(r?.delayDue&&now>=r.delayDue&&!r.items.delay)due.push({id:t.id,kind:'delay',due:r.delayDue});if(r?.reviewDue&&now>=r.reviewDue&&!r.items.review)due.push({id:t.id,kind:'review',due:r.reviewDue});if(r?.items.review&&r.review2Due&&now>=r.review2Due&&!r.items.review2)due.push({id:t.id,kind:'review2',due:r.review2Due});if(r?.extraReviewDue&&now>=r.extraReviewDue&&!r.extraReviewDone)due.push({id:t.id,kind:'revisit',due:r.extraReviewDue});}due.sort((a,b)=>a.due-b.due||Number(b.kind==='revisit')-Number(a.kind==='revisit'));
 const eligible=lessons.filter(t=>!isReady(s,t.id)&&t.prereq.every(id=>isReady(s,id))&&!s.skills[t.id]?.items.recover2);
 const exhausted=lessons.filter(t=>!isReady(s,t.id)&&s.skills[t.id]?.items.recover2);
 const priority={'Programming foundations':['thinking','control','functions','collections','algorithms','structures','representation','systems','engineering','data','capstone'],'Build applications':['thinking','control','functions','collections','systems','engineering','algorithms','structures','representation','data','capstone'],'AI and data science':['thinking','control','functions','collections','algorithms','data','systems','representation','structures','engineering','capstone'],'Computer science research':['thinking','control','functions','collections','representation','algorithms','structures','data','systems','engineering','capstone']}[s.goal]||data.modules.map(m=>m.id);
 eligible.sort((a,b)=>{const ra=s.skills[a.id],rb=s.skills[b.id];const active=t=>t&&(t.lab||Object.keys(t.items).length)?1:0;return active(rb)-active(ra)||Number(s.diagnostic[b.id]?.correct===false)-Number(s.diagnostic[a.id]?.correct===false)||priority.indexOf(a.module)-priority.indexOf(b.module)||lessons.indexOf(a)-lessons.indexOf(b)});
 const budget=Math.min(60,Math.max(15,Number(s.minutes)||30));const reviewPlan=due.slice(0,Math.floor(budget/4));const next=budget-reviewPlan.length*4>=15?eligible[0]||null:null;
 return {due,reviewPlan,next,eligible,exhausted,blocked:lessons.filter(t=>!isReady(s,t.id)&&!t.prereq.every(id=>isReady(s,id))),projects:data.projects.filter(p=>p.goal===s.goal||s.goal===goals[0])};
}
function metrics(s,now=Date.now()){const r=Object.values(s.skills),first=r.filter(x=>x.items.transfer),eligible=r.filter(x=>x.delayDue&&now>=x.delayDue),tested=eligible.filter(x=>x.items.delay);return {ready:lessons.filter(t=>isReady(s,t.id)).length,firstAttempts:first.length,firstPasses:first.filter(x=>x.items.transfer.correct&&!x.items.transfer.assisted).length,labPassed:r.filter(x=>x.lab?.passed).length,delayEligible:eligible.length,delayTested:tested.length,delayPassed:tested.filter(x=>x.items.delay.correct&&!x.items.delay.assisted).length};}
function markRevisit(s,id,now=Date.now()){const r=skill(s,id);if(!r.extraReviewDue||now<r.extraReviewDue)throw Error('Revisit not due');r.extraReviewDone=true;}
function calendar(s,now=Date.now()){const out=[];for(const t of lessons){const r=s.skills[t.id];if(!r)continue;for(const [kind,key] of [['review','reviewDue'],['review2','review2Due'],['delay','delayDue'],['revisit','extraReviewDue']]){if(r[key]&&(kind==='revisit'?!r.extraReviewDone:!r.items[kind]))out.push({id:t.id,kind,due:r[key],overdue:r[key]<=now&&!(kind==='review2'&&!r.items.review),pending:kind==='review2'&&!r.items.review});}}return out.sort((a,b)=>a.due-b.due);}
function calibration(s){const groups=[1,2,3].map(confidence=>({confidence,n:0,correct:0}));for(const r of Object.values(s.skills))for(const kind of ['transfer','review','review2','delay']){const a=r.items[kind];if(a&&!a.assisted&&a.confidence){const g=groups[a.confidence-1];g.n++;g.correct+=Number(a.correct);}}return groups;}
function noteHint(s,id,stage){const k=id+'/'+stage;s.assistance[k]=(s.assistance[k]||0)+1;return s.assistance[k];}
return {calendar,calibration,noteHint,data,byId,DAY,goals,initial,read,save,skill,correct,record,recordLab,baseline,diagnosticIds,diagnosticItems,isReady,status,plan,metrics,markRevisit};
});
