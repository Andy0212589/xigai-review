const $=s=>document.querySelector(s),icons={
book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
list:'M9 6H21M9 12H21M9 18H21M2 5L4 7L6 4M2 11L4 13L6 10M2 17L4 19L6 16',
clock:'M3 5V10H8M3 10A9 9 0 1 1 4 17M12 7V12L16 14',
moon:'M21 14A9 9 0 0 1 10 3A9 9 0 1 0 21 14Z',
sun:'M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5',
search:'M18 10.5A7.5 7.5 0 1 1 3 10.5A7.5 7.5 0 1 1 18 10.5M16 16L21 21',
down:'M6 9L12 15L18 9',expand:'M7 8L12 3L17 8M7 16L12 21L17 16',fold:'M7 3L12 8L17 3M7 21L12 16L17 21',
close:'M5 5L19 19M19 5L5 19',pie:'M10 3A9 9 0 1 0 21 14H10ZM14 2V10H22Q21 3 14 2Z',
grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
dice:'M6 3H18Q21 3 21 6V18Q21 21 18 21H6Q3 21 3 18V6Q3 3 6 3M8 8H8.4M12 12H12.4M16 16H16.4',
pen:'M3 21L8 20L21 7Q22 6 20 4Q18 2 17 3L4 16ZM14 6L18 10M4 16L8 20',
check:'M4 12L9 17L20 6',again:'M3 4V10H9M3 10A9 9 0 1 1 5 18'}
const icon=n=>n?'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[n]+'"/></svg>':''
const btn=(s,f,i='',c='')=>'<button class="'+c+'" onclick="'+f+'">'+icon(i)+s+'</button>'
const cats=['全部题目','导论 · 思想的创立','新时代中国特色社会主义','中国式现代化','党的领导与党的建设','全面深化改革开放','高质量发展','全过程人民民主','社会主义文化强国','民生与社会治理','生态文明建设','人类命运共同体']
const modes=['题库复习','背诵清单','复习记录'],states=['未复习','待巩固','已掌握'],key='xigaiReview2026fall',modal=$('dialog')
let db={s:{},log:[],dark:false},mode=0,cat=0,opened=new Set(),timer,queue=[],index=0,single=false,results=[],drafts={},revealed=false,last=0
function migrate(previous){
 const oldIds=[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 12, 14, 15, 33, 17, 34, 35, 19, 0, 22, 0, 24, 26, 0, 27, 28, 36, 30, 37, 32]
 const toNew=id=>id>0?oldIds.indexOf(Number(id))+1:0
 const s={},log=[]
 for(const [oldId,state] of Object.entries(previous.s||{})){
   const id=toNew(oldId)
   if(id && (state===1||state===2))s[id]=state
 }
 for(const h of previous.log||[]){
   const id=toNew(h.id)
   if(id)log.push({...h,id})
 }
 return {s,log,dark:!!previous.dark}
}
try{
 const current=localStorage.getItem(key)
 if(current)db=JSON.parse(current)
 else {
  const old=localStorage.getItem('xigaiReview37v1')
  if(old){db=migrate(JSON.parse(old));save()}
 }
}catch{}
function notice(s){clearTimeout(timer);$('#notice').textContent=s;timer=setTimeout(()=>$('#notice').textContent='',2400)}
function save(){try{localStorage.setItem(key,JSON.stringify(db))}catch{notice('浏览器无法保存进度，请检查存储权限')}}
function theme(){document.body.classList.toggle('dark',db.dark);$('#theme').innerHTML=icon(db.dark?'sun':'moon')}
$('#theme').onclick=()=>{db.dark=!db.dark;theme();save()}
$('#logo').innerHTML='<span>'+icon('book')+'</span>期末复习'
$('#actions').innerHTML=btn('开始自测','start(false)','pen','btn primary')+btn('随机抽题','start(true)','dice','btn')
$('#search').insertAdjacentHTML('afterbegin',icon('search'));$('#filter').insertAdjacentHTML('beforeend',icon('down'))
$('input').oninput=$('select').onchange=()=>{opened.clear();render()}
const statusOf=x=>db.s[x.id]||0,belongs=(x,c)=>!c||x.c===c
function filtered(historyView=false){
let s=$('input').value.trim().toLowerCase().split(/\s+/),f=$('select').value
return bank.filter(x=>belongs(x,cat)&&(historyView||!f||statusOf(x)==f)&&s.every(w=>/^\d+$/.test(w)?x.id==w:[x.q,cats[x.c],...x.k,...x.labels,...x.a,...x.b,...x.p,x.m,x.t].join(' ').includes(w)))}
function reset(){cat=0;$('input').value=$('select').value='';opened.clear();render()}
function tab(i){mode=i;reset();window.scrollTo(0,0)}
function filterStatus(i){mode=1;reset();$('select').value=i;render();$('.layout').scrollIntoView()}
function choose(i){cat=i;opened.clear();render();if(innerWidth>800&&$('.layout').getBoundingClientRect().top<0)$('.layout').scrollIntoView()}
function stats(){
let n=[0,1,2].map(i=>bank.filter(x=>statusOf(x)===i).length),v=Math.round(n[2]/bank.length*100)
$('#stats').innerHTML='<h3>'+icon('pie')+'背诵进度</h3><div class="stats"><div class="ring" style="--v:'+v+'%"><div><b>'+v+'%</b>掌握率</div></div><div class="counts">'+[2,1,0].map(i=>btn('<i></i>'+states[i]+'<b>'+n[i]+'</b>','filterStatus('+i+')','','s'+i)).join('')+'</div></div>'}
function answer(x){
const points=x.a.map((t,i)=>'<li><strong>'+x.labels[i]+'</strong>'+t.replace(/([①-⑨][^①-⑨]+)/g,'<span class="subpoint">$1</span>')+'</li>').join('')
return '<div class="answer"><h4>速记口诀</h4>'+x.m+'<h4>分点作答 <small>题纲第 '+x.page+' 页 · 整理补充</small></h4><ol class="outline">'+points+'</ol><h4>必背关键词</h4>'+x.k.map(w=>'<span class="chip">'+w+'</span>').join('')+'<div class="warn"><b>易混辨析</b>'+x.t+'</div><details><summary>查看精简提纲</summary><ol>'+x.p.map(t=>'<li>'+t+'</li>').join('')+'</ol></details><details><summary>查看拓展详解</summary><small>'+x.ref+'</small>'+(x.url?'<p><a style="color:var(--green)" href="'+x.url+'" target="_blank" rel="noopener noreferrer">延伸阅读：长征精神的内涵</a></p>':'')+x.b.map(b=>'<p>'+b+'</p>').join('')+'</details></div>'}
const marks=id=>btn('待巩固','mark('+id+',1)','again','btn')+btn('已掌握','mark('+id+',2)','check','btn primary')
function toolsFor(id){return '<div class="tools">'+btn('单题自测','start(true,'+id+')','pen')+marks(id)+'</div>'}
function sectionLabel(x){
 const num=x.c===1?'导论':'专题'+'一二三四五六七八九十'[x.c-2]
 return num+' · 第 '+x.local+' 题'+(x.c===1?' · 思想的创立':' · '+cats[x.c])
}
function item(x,h){
let id=x.id,op=opened.has(id),s=h?h.s:statusOf(x)
return '<article class="item '+(mode?'compact':'')+'" data-id="'+id+'"><button class="row" aria-expanded="'+op+'" onclick="toggle('+id+')"><span class="num">'+String(id).padStart(2,'0')+'</span><span class="title">'+x.q+'<small>'+(h?new Date(h.time).toLocaleString('zh-CN',{hour12:false,timeZone:'Asia/Shanghai'})+'（北京时间） · '+h.kind:sectionLabel(x))+'</small></span><span class="tag s'+s+'"><i></i>'+states[s]+'</span>'+icon('down')+'</button>'+(op?answer(x):'')+(op||mode===1?toolsFor(id):'')+'</article>'}
function render(){
stats()
$('nav').innerHTML=modes.map((s,i)=>btn(s,'tab('+i+')',['book','list','clock'][i],mode===i?'on':'')).join('')
let offset=$('aside').scrollLeft,top=$('aside').scrollTop
$('aside').innerHTML='<h3>'+icon('grid')+'知识点分类</h3>'+cats.map((s,i)=>btn(s+'<span>'+bank.filter(x=>belongs(x,i)).length+'</span>','choose('+i+')','',cat===i?'on':'')).join('')
$('aside').scrollLeft=offset;$('aside').scrollTop=top
let a=filtered(mode===2),logs=db.log.filter(h=>a.includes(bank[h.id-1])&&(!$('select').value||h.s==$('select').value)),hist=mode===2,count=hist?logs.length:a.length,all=count&&a.every(x=>opened.has(x.id))
$('#list').innerHTML='<div class="heading"><b>'+(mode?modes[mode]:cats[cat])+'</b><small>共 '+count+(hist?' 条':' 题')+'</small>'+(count&&!hist?btn(all?'全部收起':'全部展开','expand('+!all+')',all?'fold':'expand'):'')+'</div>'+(count?(hist?logs.map(h=>item(bank[h.id-1],h)):a.map(x=>item(x))).join(''):'<div class="box empty">'+(hist&&!db.log.length?'还没有复习记录，标记掌握状态后会自动记录。'+btn('去复习','tab(0)','book','btn'):'没有匹配的结果'+btn('清除筛选','reset()','','btn'))+'</div>')
}
function toggle(id){opened.has(id)?opened.delete(id):opened.add(id);render()}
function expand(on){opened=new Set(on?filtered().map(x=>x.id):[]);render()}
function mark(id,s,kind='复习'){db.s[id]=s;db.log.unshift({id,s,time:Date.now(),kind});notice('第 '+id+' 题已标记为「'+states[s]+'」');save();render()}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function start(one,id,again){
let a=again|| (id?[bank[id-1]]:filtered())
if(!a.length)return notice('没有可练习的题目，请调整筛选条件')
single=one;queue=one?shuffle(a):a;if(one&&a.length>1&&a[0].id===last)queue.push(queue.shift())
index=0;results=[];drafts={};revealed=false;quiz();if(!modal.open)modal.showModal()
}
function frame(s){return '<div class="flex"><b>'+s+'</b><button aria-label="关闭" onclick="modal.close()">'+icon('close')+'</button></div>'}
function quiz(){
let x=queue[index];last=x.id
modal.innerHTML=frame((single&&queue.length>1?'随机抽题':'自测模式')+'　'+(index+1)+' / '+queue.length)+'<p><small>'+sectionLabel(x)+' · 总第 '+x.id+' 题</small></p><h2>'+x.q+'</h2><textarea aria-label="作答提纲" placeholder="先试着默背，也可以在这里写下答题提纲…"></textarea>'+(revealed?answer(x)+'<div class="tools"><small>对照要点自评</small>'+btn('待巩固','grade(1)','again','btn')+btn('已掌握','grade(2)','check','btn primary')+'</div>':'<div class="tools">'+(single&&queue.length-index>1?btn('换一题','swap()','dice','btn'):'<span></span>')+btn('查看答案','reveal()','book','btn primary')+'</div>')
let t=$('textarea');t.value=drafts[x.id]||'';t.oninput=()=>drafts[x.id]=t.value;modal.scrollTop=0
}
function swap(){queue.push(queue.splice(index,1)[0]);quiz()}
function reveal(){revealed=true;quiz();modal.querySelector('.answer').scrollIntoView({block:'start'})}
function grade(s){let x=queue[index];mark(x.id,s,single?'抽题':'自测');results.push({x,s});revealed=false;index++
if(index<queue.length)return quiz()
let weak=results.filter(r=>r.s===1).map(r=>r.x)
modal.innerHTML=frame('本轮练习完成')+'<h2>已掌握 '+(index-weak.length)+' 题，待巩固 '+weak.length+' 题</h2>'+weak.map(x=>'<p>第 '+x.id+' 题　'+x.q+'</p>').join('')+'<div class="tools">'+btn('结束练习','modal.close()','','btn')+btn('再练一轮','start(single,null,queue)','again','btn')+(weak.length?btn('重练待巩固','retry()','pen','btn primary'):'')+'</div>';modal.scrollTop=0}
function retry(){start(false,null,results.filter(r=>r.s===1).map(r=>r.x))}
theme();render()
