
{

const fs=require('fs'),assert=require('assert/strict'),vm=require('vm'),file=require('node:path').resolve(__dirname,'..','yuketang-helper.user.js'),src=fs.readFileSync(file,'utf8').replace(/\r?\n/g,'\r\n');
const piece=(a,b)=>{let x=src.indexOf(a),y=src.indexOf(b,x);assert(x>0&&y>x,a);return src.slice(x,y)};

const code=['var SUBMIT_RE =','var TIMING =','//#region src/runner/context.ts','var stepping =','function gotoIndex(','//#region src/runner/step.ts'].map(q=>piece(q,'//#endregion')).join('\n');
for(const [mode,expected] of Object.entries({'success':[1,0,1],'slow':[1,0,1],'next':[1,1,0],'disabled':[0,0,0],'reject':[1,0,0],'timeout':[1,0,0],'flicker':[1,0,0],'off':[0,0,0],'offAfter':[1,0,0],'wrong':[0,0,0],'missing':[0,1,0],'already':[0,0,1],'noTab':[1,0,0],'fillOnly':[0,0,0],'noAnswer':[0,0,0],'reset':[0,0,0],'noBar':[1,0,1]})){
let now=10000,clicks=0,nav=0,done=0,when=Infinity,idx=mode==='missing'?2:1,total=['missing','next'].includes(mode)?2:1,checked=false,logs=[],cfg={ai_go:mode!=='fillOnly',ai_auto:true};
const answered=n=>n===idx && (mode==='missing'||mode==='already'||(now-when>=(mode==='slow'?16500:400)&&!['timeout','flicker'].includes(mode))||(mode==='flicker'&&now>when&&now-when<1300)) || n===1&&mode==='next'&&now-when>=400;
let title={get textContent(){return idx+'. 题目'}},input={get checked(){return checked},get disabled(){return clicks>0},value:'A'},label={get className(){return 'el-radio'+(checked?' is-checked':'')},querySelector:q=>q.startsWith('input')?input:null,click(){checked=mode!=='wrong'}};
const item={querySelector:q=>q==='.item-type'?title:null,querySelectorAll:q=>q.includes('label.el-radio')?[label]:[],textContent:'题目'};
let tabs=Array.from({length:mode==='noTab'?0:total},(_,k)=>({getAttribute:()=>String(k+1),querySelector:q=>q.includes('icon-status')&&answered(k+1)?{}:null,click(){nav++;idx=k+1}}));
let button={className:'',textContent:'提交',get disabled(){return mode==='disabled'||clicks>0},click(){clicks++;when=now}};
let doc={querySelector:q=>q==='.item-type'?title:q==='.problem-fixedbar'&&mode!=='noBar'?doc:null,querySelectorAll:q=>q==='.subject-item'?[item,...tabs]:q.includes('button')?[button]:q.includes('toast')&&mode==='reject'&&now-when>=800?[{textContent:'提交失败'}]:[]};
let ctx=vm.createContext({doc:()=>doc,Date:{now:()=>now},console,setTimeout:(f,t)=>{now+=t;if(mode==='off'||(mode==='offAfter'&&clicks))cfg.ai_go=false;if(mode==='reset')ctx.resetState();f()},runOnce:false,onTick:null,answerPreview:String});
vm.runInContext(code,ctx);
ctx.setHooks({getCfg:k=>cfg[k],setCfg:(k,v)=>cfg[k]=v,log:t=>logs.push(t),onAllDone:()=>done++});
ctx.state.EX={list:Array(total),answers:mode==='noAnswer'?{}:{1:'A',2:'A'}};ctx.state.rewound=true;ctx.navAt=7000;
ctx.step();if(mode==='noAnswer'){ctx.step();ctx.step()}
assert.deepEqual([clicks,nav,done],expected,mode+': '+logs);
assert.equal(ctx.isStepping(),false,mode);
if(['reject','timeout','flicker','disabled','noTab','noAnswer','wrong'].includes(mode))assert.equal(cfg.ai_go,false,mode);
if(mode==='timeout'){let count=logs.length;ctx.tick();ctx.tick();assert.equal(logs.length,count);cfg.ai_go=true;ctx.step();assert.equal(clicks,1)}
console.log('PASS',mode);
}

}
{

const fs=require('fs'),assert=require('assert/strict'),vm=require('vm'),file=require('node:path').resolve(__dirname,'..','yuketang-helper.user.js'),src=fs.readFileSync(file,'utf8').replace(/\r?\n/g,'\r\n');
const piece=(a,b)=>{let x=src.indexOf(a),y=src.indexOf(b,x);assert(x>0&&y>x,a);return src.slice(x,y)};

const code=['var SUBMIT_RE =','var TIMING =','//#region src/runner/context.ts','var stepping =','function gotoIndex(','//#region src/runner/step.ts'].map(q=>piece(q,'//#endregion')).join('\n');

const extra=piece('var runOnce = false;', 'function ingest(')+piece('function dispatch(cmd)', 'var answerScript =')+piece('function button(label, title, primary)', '//#endregion')+piece('function serveExerciseFrame(h)', '/**')+piece('function showStatus(msg)','/**');
const bind='(function(){'+piece('setHooks({\r\n                log: say,','for (const key of ["ai_auto"')+'}).call({cfg:{ai_auto:false,ai_go:false}})';
for(const [start,pre,expected,pause] of [[1,[],[1,2,3,4,5,6]],[4,[1,2,3],[4,5,6]],[3,[1,2,3,5],[4,6]],[5,[1,3],[5,6,2,4]],[1,[1,2,3,4],[5,6]],[6,[1,2,3,4,5,6],[]],[4,[1,2,3],[],true]]){
let now=1e5,jobs=[],idx=start,log=[],sent=[],nav=[],marked=new Set(pre),done=0,duration=0,handler;
function later(f,t){jobs.push([now+t,f]);return 1}
function repeat(f,t){return later(()=>{f();repeat(f,t)},t)}
let inputs=Array.from({length:7},()=>({checked:false,value:'A'}));
const title={get textContent(){return '第'+idx+'题'}},label={className:'el-radio',querySelector:q=>q.startsWith('input')?inputs[idx]:null,click(){inputs[idx].checked=true}};
const item={querySelector:q=>q==='.item-type'?title:null,querySelectorAll:q=>q.includes('label.el-radio')?[label]:[],textContent:'题目'};
let tabs=Array.from({length:6},(_,k)=>({getAttribute:()=>String(k+1),querySelector:q=>q.includes('icon-status')&&marked.has(k+1)?{}:null,click(){nav.push(k+1);later(()=>idx=k+1,350)}}));
let button={className:'',textContent:'提交',get disabled(){return !inputs[idx].checked||sent.includes(idx)},click(){const n=idx;sent.push(n);later(()=>marked.add(n),1100)}};
let doc={querySelector:q=>q==='.item-type'?title:q==='.problem-fixedbar'?doc:null,querySelectorAll:q=>q==='.subject-item'?[item,...tabs]:q.includes('button')?[button]:q.includes('toast')?[]:[]};
const buttons={},el=()=>({style:{},append(){},replaceChildren(){},addEventListener(event,cb){buttons[this.textContent]=cb}});
const ctx=vm.createContext({doc:()=>doc,Date:{now:()=>now},console,setTimeout:later,setInterval:repeat,onTick:null,answerPreview:String,say:t=>log.push(t),reportAllDone:n=>{duration=now-1e5;done++},document:{createElement:el},paintThink(){},pending:'',pendingThink:'',isExerciseFrame:()=>false,EV_CMD:'cmd',import_lib:{cors:{on:(k,f)=>handler=f}},sendCmd:cmd=>handler([cmd])});
vm.runInContext(code+extra+bind,ctx);
ctx.serveExerciseFrame({runAll:ctx.runAll,pauseAll:ctx.pauseAll});
ctx.renderPanelBody(el(),{runAll:()=>ctx.dispatch('runAll'),pauseAll:()=>ctx.dispatch('pauseAll')});
ctx.state.EX={list:Array(6),answers:{1:'A',2:'A',3:'A',4:'A',5:'A',6:'A'}};
buttons['▶ 连续填写并提交']();
if(pause)later(buttons['暂停'],900);
while(jobs.length&&now<2e5){jobs.sort((a,b)=>a[0]-b[0]);let job=jobs.shift();now=job[0];job[1]()}
assert.deepEqual(sent,expected,JSON.stringify({start,log,nav,sent}));
assert.equal(done,pause?0:1,JSON.stringify({start,log,nav,sent}));
assert.equal(ctx.runOnce,false);
console.log('PASS',start,sent,duration);
}

}
{

const fs=require('fs'),assert=require('assert/strict'),vm=require('vm'),file=require('node:path').resolve(__dirname,'..','yuketang-helper.user.js'),src=fs.readFileSync(file,'utf8').replace(/\r?\n/g,'\r\n');
const piece=(a,b)=>{let x=src.indexOf(a),y=src.indexOf(b,x);assert(x>0&&y>x,a);return src.slice(x,y)};

const code=['var SUBMIT_RE =','var TIMING =','//#region src/runner/context.ts','var stepping =','function gotoIndex(','//#region src/runner/step.ts'].map(q=>piece(q,'//#endregion')).join('\n');

const extra=piece('var runOnce = false;', 'function ingest(')+piece('function dispatch(cmd)', 'var answerScript =')+piece('function button(label, title, primary)', '//#endregion')+piece('function serveExerciseFrame(h)', '/**')+piece('function showStatus(msg)','/**');
const bind='(function(){'+piece('setHooks({\r\n                log: say,','for (const key of ["ai_auto"')+'}).call({cfg:{ai_auto:false,ai_go:false}})';
const total=30,ids=Array.from({length:total},(_,i)=>i+1);
for(const mode of ['normal','from21','decimal','wrong','missing','virtual','late','noIcon','switchGroup']){
let start=mode==='normal'?1:21,pre=ids.slice(0,start-1),pause=false;
let now=1e5,jobs=[],idx=start,log=[],sent=[],nav=[],marked=new Set(pre),done=0,duration=0,handler;
function later(f,t){jobs.push([now+t,f]);return 1}
function repeat(f,t){return later(()=>{f();repeat(f,t)},t)}
let inputs=Array.from({length:total+1},(_,n)=>({checked:false,value:n===22&&(mode==='wrong'||mode==='decimal')?'B':'A'}));
const title={get textContent(){if(mode==='switchGroup'&&idx===22)return '多选题 22、';return '第'+idx+'题'+(mode==='decimal'&&idx===22?'（2.5分）':'')}},label={className:'el-radio',querySelector:q=>q.startsWith('input')?inputs[idx]:null,click(){inputs[idx].checked=true}};
const item={querySelector:q=>q==='.item-type'?title:null,querySelectorAll:q=>q.includes('label.el-radio')?[label]:[],get textContent(){return mode==='noIcon'&&idx===22&&marked.has(idx)?'提交成功':'题目'}};
let tabs=Array.from({length:total},(_,k)=>({getAttribute:()=>String(k+1),querySelector:q=>q.includes('icon-status')&&marked.has(k+1)&&!(mode==='noIcon'&&k===21)?{}:null,click(){nav.push(k+1);later(()=>idx=k+1,350)}}));
let button={className:'',textContent:'提交',get disabled(){return !inputs[idx].checked||sent.includes(idx)},click(){const n=idx;sent.push(n);later(()=>marked.add(n),mode==='late'&&n===22?23000:1100)}};
let doc={querySelector:q=>q==='.item-type'?title:q==='.problem-fixedbar'?doc:null,querySelectorAll:q=>q==='.subject-item'?[item,...(mode==='virtual'&&idx>=22?tabs.slice(21):tabs)]:q.includes('button')?[button]:q.includes('toast')?[]:[]};
const buttons={},el=()=>({style:{},append(){},replaceChildren(){},addEventListener(event,cb){buttons[this.textContent]=cb}});
const ctx=vm.createContext({doc:()=>doc,Date:{now:()=>now},console,setTimeout:later,setInterval:repeat,onTick:null,answerPreview:String,say:t=>log.push(t),reportAllDone:n=>{duration=now-1e5;done++},document:{createElement:el},paintThink(){},pending:'',pendingThink:'',isExerciseFrame:()=>false,EV_CMD:'cmd',import_lib:{cors:{on:(k,f)=>handler=f}},sendCmd:cmd=>handler([cmd])});
vm.runInContext(code+extra+bind,ctx);
ctx.serveExerciseFrame({runAll:ctx.runAll,pauseAll:ctx.pauseAll});
ctx.renderPanelBody(el(),{runAll:()=>ctx.dispatch('runAll'),pauseAll:()=>ctx.dispatch('pauseAll')});
ctx.state.EX={list:Array(total),answers:Object.fromEntries(ids.map(i=>[i,mode==='missing'&&i===22?undefined:(i===22&&mode==='decimal'?'B':'A')]))};
buttons['▶ 连续填写并提交']();
if(pause)later(buttons['暂停'],900);
while(jobs.length&&now<3e5){jobs.sort((a,b)=>a[0]-b[0]);let job=jobs.shift();now=job[0];job[1]()}
assert.equal(done,['wrong','missing','late'].includes(mode)?0:1,mode+': '+log.at(-1));assert.equal(sent.length,new Set(sent).size);console.log('PASS',mode)}
}
