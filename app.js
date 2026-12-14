const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog'),cats=['主菜','配菜','湯品']
const paths=['M3 11L12 3L21 11V21H15V14H9V21H3Z','M3 6H21V21H3ZM3 11H21M8 3V8M16 3V8','M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L22 22','M2 4H5L8 16H19L22 7H6M9 20h1M17 20h1','M12 21L4 13C-3 5 8 0 12 7C16 0 27 5 20 13Z']
const pages={home:'餐桌',calendar:'月曆',search:'找食譜',shop:'採買',fav:'收藏'}
const today=()=>Math.floor((Date.now()+3600000)/86400000)
let base=today(),day=base,page='home',mode=0,category=-1,q='',recipes=[],offline=false
let state={n:5,ids:Array.from({length:90},(_,i)=>i),fav:[],checks:{}}
try{Object.assign(state,JSON.parse(localStorage.getItem('happy2')))}catch{}
function save(){try{localStorage.setItem('happy2',JSON.stringify(state))}catch{alert('無法儲存，請開啟瀏覽器的網站資料權限。')}}
const date=d=>new Date(d*86400000),fmt=d=>new Intl.DateTimeFormat('zh-TW',{timeZone:'UTC',month:'numeric',day:'numeric',weekday:'short'}).format(date(d))
const menu=d=>cats.map((_,c)=>recipes[state.ids[c*30+d%30]])
const cost=r=>Math.round(r.cost*state.n/5),amount=v=>Math.round(v*state.n*20)/100
const btn=(a,t,k='')=>`<button class="${k}" data-go="${a}">${t}</button>`
const title=(a,b,c='')=>`<div class="row title"><div><div class="gold">${a}</div><h1>${b}</h1></div>${c}</div>`
const heart=r=>state.fav.includes(r.id)?'♥':'♡'
function card(r,home=false){
return `<article class="card ${home&&!r.c?'hero':''}"><button data-go="recipe:${r.id}"><img src="${r.img}" alt=""><div class="info"><div class="gold">${cats[r.c]}　0${r.c+1}</div><h2>${r.name}</h2><small>${r.time} 分鐘　約 NT$ ${cost(r)}</small></div></button><button aria-label="切換收藏${r.name}" class="heart" data-go="love:${r.id}">${heart(r)}</button>${home?`<div class="bar">${btn('swap:'+r.c,'↻ 換菜')}${btn('recipe:'+r.id,'看食譜  ›')}</div>`:''}</article>`
}
function results(){
let keys=q.trim().split(/[、,，\s]+/).filter(Boolean)
let list=recipes.filter(r=>(category<0||category===r.c)&&(page==='fav'?state.fav.includes(r.id):keys.every(k=>((mode?'':r.name)+[...r.a,...r.b].map(x=>x[0]).join(' ')).replaceAll('臺','台').includes(k))))
$('#list').innerHTML=`<p class="note">${list.length} 道料理</p><section class="grid">${list.map(r=>card(r)).join('')||(page==='fav'?'按食譜上的 ♡ 收藏喜歡的菜。':'試試減少食材或改用其他關鍵字。')}</section>`
}
function shop(){
let items=new Map()
menu(day).forEach(r=>[...r.a,...r.b].forEach(([n,v,u])=>{let k=n+u;items.set(k,[n,v+(items.get(k)?.[1]||0),u])}))
return title(fmt(day),'採買清單',btn('calendar','選日期','chip'))+`<small>${state.n} 人份 · ${menu(day).map(r=>r.name).join('、')}</small>`+[...items.values()].map(([n,v,u],i)=>`<label><input type="checkbox" data-item="${n}" ${state.checks[day]?.includes(n)?'checked':''}><span>${n}</span>${amount(v)} ${u}</label>`).join('')+btn('clear','清除勾選')
}
function render(){
$('#people').textContent=state.n+' 人份 ⌄'
$('nav').innerHTML=Object.keys(pages).map((p,i)=>btn(p,`<svg viewBox="0 0 24 24"><path d="${paths[i]}"/></svg>${pages[p]}`,p===page?'active':'')).join('')
if(page==='home'){
let dishes=menu(day),total=dishes.reduce((s,r)=>s+cost(r),0)
main.innerHTML=title(fmt(day)+'　・　'+state.n+' 人份',day===base?'今日餐桌': '當日餐桌',btn(day===base?'calendar':'today',day===base?'30 天月曆 ›':'回到今天','chip'))+`<section class="grid">${dishes.map(r=>card(r,true)).join('')}</section><div class="total row"><div>本餐約 <strong>NT$ ${total}</strong><br><small>每人約 NT$ ${Math.round(total/state.n)}</small></div>${btn('shop','採買清單 ›','primary')}</div><small>台灣時間每日 07:00 更新 · 餐費為食材估價 · 圖片為示意插畫<br>幸福五人餐桌 V2.0　${btn('settings','安裝與設定')}</small>`
}else if(page==='calendar'){
main.innerHTML=title('每日一主菜・一配菜・一湯','30 天月曆')+Array.from({length:30},(_,i)=>{let d=base+i,t=date(d);return btn('day:'+d,`<b>${t.getUTCMonth()+1}/${t.getUTCDate()}<br><small>${i?'週'+'日一二三四五六'[t.getUTCDay()]:'今日'}</small></b><span>${menu(d).map(r=>r.name).join(' · ')}</span>›`,'day '+(day===d?'selected':''))}).join('')
}else if(page==='shop')main.innerHTML=shop()
else{
main.innerHTML=title('幸福五人餐桌',page==='fav'?'我的收藏':'料理手帖')+(page==='search'?`<div class="tabs">${['食譜搜尋','冰箱食材'].map((n,i)=>btn('mode:'+i,n,i===mode?'active':'')).join('')}</div><input type="search" placeholder="${mode?'食材用空格分開，例如 雞蛋 蔥':'輸入菜名或食材'}">${mode?'<small>列出包含所有輸入食材的料理</small>':''}`:'')+`<div class="tabs">${['全部',...cats].map((n,i)=>btn('cat:'+(i-1),n,i-1===category?'active':'')).join('')}</div><div id="list"></div>`
if($('input[type=search]')){$('input').value=q;$('input').oninput=e=>{q=e.target.value;results()}}
results()
}
}
function popup(html){modal.innerHTML='<div class="row"><b>幸福五人餐桌</b>'+btn('close','關閉 ×')+'</div>'+html;if(!modal.open)modal.showModal();modal.scrollTop=0}
function settings(){popup(`<h2>用餐人數</h2><div class="total row">${btn('num:-1','－','primary')}${state.n} 人份${btn('num:1','＋','primary')}</div><p>份量及費用依五人份等比例換算。整顆食材可打散分取或按口味取整。餐費為預估，未含主食與能源。</p><h3>安裝到主畫面</h3><p>Android 在 Chrome 選單選「加到主畫面」或「安裝」。iPhone 在 Safari 點分享，再選「加入主畫面」。</p><p id="status">${offline?'離線資料已備妥':'請保持連線，等待離線資料備妥'}</p><small>收藏、換菜、人數與採買勾選保存在此瀏覽器。換菜會和其他日期交換同類料理，並重設這兩天的勾選。</small>`)}
function detail(r){
let group=(t,arr)=>'<h3>'+t+'</h3>'+arr.map(([n,v,u])=>`<div class="line">${n}<b>${amount(v)} ${u}</b></div>`).join('')
popup(`<img src="${r.img}" alt="${r.name}示意圖"><div class="row"><h2>${r.name}</h2>${btn('love:'+r.id,heart(r)+' 收藏','chip')}</div><small>${state.n} 人份　${r.time} 分鐘　約 NT$ ${cost(r)}</small>${group('食材',r.a)}${group('調味與用水',r.b)}<h3>料理步驟</h3><ol>${r.steps.map(s=>'<li>'+s+'。</li>').join('')}</ol>`)
}
document.onchange=e=>{let n=e.target.dataset.item;if(!n)return;let a=state.checks[day]??=[];if(e.target.checked)a.push(n);else state.checks[day]=a.filter(k=>k!==n);save()}
document.onclick=e=>{
let action=e.target.closest('button')?.dataset.go;if(!action||!recipes.length)return
let [a,v]=action.split(':'),i=Number(v)
if(a==='close')return modal.close()
if(a==='settings')return settings()
if(a==='num'){state.n=Math.max(1,Math.min(30,state.n+i));save();render();return settings()}
if(a==='recipe')return detail(recipes[i])
if(a==='love'){state.fav=state.fav.includes(i)?state.fav.filter(k=>k!==i):[...state.fav,i];save();render();if(modal.open)detail(recipes[i]);return}
if(a==='swap'){
let other=base+(day-base+1+Math.floor(Math.random()*29))%30,j=i*30+day%30,k=i*30+other%30
;[state.ids[j],state.ids[k]]=[state.ids[k],state.ids[j]]
delete state.checks[day];delete state.checks[other];save()
}else if(a==='clear'){delete state.checks[day];save()}
else if(a==='cat')category=i
else if(a==='mode'){mode=i;q='';category=-1}
else{page=a in pages?a:'home';if(a==='day')day=i;if(a==='today'||a==='home')day=base;category=-1;q='';mode=0;scrollTo(0,0)}
render()
}
function tick(){let t=today();if(t!==base&&recipes.length){base=day=t;modal.close();render()}}
fetch('recipes.json').then(r=>r.json()).then(data=>{recipes=data;render();setInterval(tick,1000);document.addEventListener('visibilitychange',tick);window.addEventListener('pageshow',tick)}).catch(()=>main.textContent='食譜尚未載入，請連線後重新整理。')
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{offline=true;if($('#status'))$('#status').textContent='離線資料已備妥'})

