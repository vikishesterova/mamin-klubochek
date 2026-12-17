const $=q=>document.querySelector(q),icons=['M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z','M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v6l3 2','M12 21 3.5 12C-3 4 7 0 12 7 17 0 27 4 20.5 12Z','M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0','M6 3v18l14-9z','M5 5l14 14M19 5 5 19']
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(i===4?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[i]+'"/></svg>'
const tabs=['Все игрушки','Вяжу сейчас','Избранное'],filters={'Все':null,'Елена Белова':[400,401,402],'Зверята':[405,406,400,401,12,13,1,8,0,14,11,4,9,7,6,5,2,22,10,105,315,116,301,337,99,96,76],'Птицы':[17,3,127,68,95,108],'Куклы':[16,124,160],'Новый год':[402,0,160,124,23,125,108,96,315]}
let tab=0,filter=location.hash==='#belova'?'Елена Белова':'Все',state={},active,scroll=0
try{state=JSON.parse(localStorage.klubok||'{}')}catch{}
function save(){try{localStorage.klubok=JSON.stringify(state)}catch{$('#warn').hidden=false}}
const item=v=>state[v.id]??=( {} )
function time(t){return [Math.floor(t/3600)||null,Math.floor(t/60)%60,Math.floor(t%60)].filter(x=>x!==null).map((x,i)=>i?String(x).padStart(2,'0'):x).join(':')}
const norm=s=>s.toLowerCase().replaceAll('ё','е')
$('#glass').innerHTML=icon(3)
$('input').oninput=draw
function draw(){
 $('nav').innerHTML=tabs.map((s,i)=>'<button data-tab="'+i+'" class="'+(tab===i?'on':'')+'">'+icon(i)+s+'</button>').join('')
 $('h1').textContent=tab?tabs[tab]:'Игрушки спицами'
 $('#filters').innerHTML=tab?'':Object.keys(filters).map(s=>'<button data-filter="'+s+'" class="'+(filter===s?'on':'')+'">'+s+'</button>').join('')
 let list=videos.filter(v=>(tab===1?item(v).watch:tab===2?item(v).fav:!filters[filter]||filters[filter].includes(v.n))&&norm(v.title+' '+v.author).includes(norm($('input').value.trim())))
 if(tab===1)list.sort((a,b)=>item(b).watch-item(a).watch)
 $('#grid').innerHTML=list.map(v=>`<article><a href="#toy${v.n}"><div class="pic"><img alt="" loading="lazy" src="${v.n}.jpg" style="object-position:${Math.min(100,Math.max(0,50+(v.x-50)*2.25))}% center"><span class="time">${icon(4)}${time(v.duration)}</span></div>${v.title}</a><button class="heart ${item(v).fav?'saved':''}" aria-label="${item(v).fav?'Убрать из избранного':'В избранное'} · ${v.title}" data-fav="${v.n}">${icon(2)}</button>${summary(v)?'<small>'+summary(v)+'</small>':''}</article>`).join('')||'<div id="empty"><p>'+($('input').value||filter!=='Все'?'По этому запросу игрушек нет.':tab===1?'Здесь появятся уроки, которые вы открывали.':'Нажмите на сердечко рядом с игрушкой, чтобы сохранить её.')+'</p><button class="on" data-tab="0">Все игрушки</button></div>'
}
function current(v){return v.parts?.[item(v).part||0]||v}
function progress(v){return item(current(v)).pos||0}
function summary(v){
 const n=v.parts?.length||1,t=progress(v)
 const parts=n>1?(item(v).watch?'Часть '+(1+(item(v).part||0))+' из '+n:n+' части'):''
 return [v.parts?v.author:'',parts,t?'С '+time(t):''].filter(Boolean).join(' · ')
}
function partButtons(v){
 if(!(v.parts?.length>1))return ''
 return '<div class="parts">'+v.parts.map((p,i)=>`<button data-part="${i}" aria-pressed="${p===current(v)}" class="${p===current(v)?'on':'alt'}">Часть ${i+1}<small>${time(p.duration)}</small></button>`).join('')+'</div>'
}
function route(){
 const v=videos.find(v=>'#toy'+v.n===location.hash)
 if(!active&&v)scroll=window.scrollY
 active=v
 $('#catalog').hidden=!!v;$('#lesson').hidden=!v
 if(!v){$('#lesson').innerHTML='';draw();window.scrollTo(0,scroll);return}
 let video=current(v),t=progress(v);item(v).watch=Date.now();save()
 $('#lesson').innerHTML=`<div class="row"><button id="back">${icon(5)}К списку</button><button data-fav="${v.n}"></button></div><h1>${v.title}</h1><p>${v.author} · ${time(v.duration)}</p>${partButtons(v)}<iframe title="${v.title}" src="https://rutube.ru/play/embed/${video.id}?t=${t}" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe><div class="row"><button id="start" class="alt">С начала</button><button ${v.parts?.length>1 && video!==v.parts.at(-1)?'data-part="'+((item(v).part||0)+1)+'" class="on">Следующая часть':'id="done" class="on">Закончить вязание'}</button></div>${v.note?'<p>'+v.note+'</p>':''}<p>Если видео не запускается, откройте его на Rutube.</p><a class="action" target="_blank" rel="noopener" href="https://rutube.ru/video/${video.id}/?t=${t}">Смотреть на Rutube</a>`
 favorite();window.scrollTo(0,0)
}
function favorite(){const b=$('#lesson [data-fav]');b.className=item(active).fav?'saved':'';b.innerHTML=icon(2)+(item(active).fav?'В избранном':'В избранное')}
function listUrl(){history.replaceState(null,'',location.pathname+(filter==='Елена Белова'?'#belova':''))}
document.onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 const d=b.dataset
 if(d.tab!==undefined){tab=+d.tab;filter='Все';listUrl();$('input').value='';draw();window.scrollTo(0,0)}
 if(d.filter){filter=d.filter;listUrl();draw();$('#filters .on').scrollIntoView({block:'nearest',inline:'nearest'})}
 if(d.fav){let s=item(videos.find(v=>v.n==d.fav));s.fav=!s.fav;save();active?favorite():draw()}
 if(d.part!==undefined){if(+d.part!==(item(active).part||0)){item(active).part=+d.part;route()}return}
 if(b.id==='start'){item(current(active)).pos=0;route()}
 if(b.id==='done'){let s=item(active);delete s.watch;delete s.part;for(const p of active.parts||[active])delete item(p).pos;save()}
 if(['back','done'].includes(b.id)){listUrl();route()}
}
window.onmessage=e=>{
 if(!active||e.origin!=='https://rutube.ru'||e.source!==$('iframe')?.contentWindow)return
 try{let m=typeof e.data==='string'?JSON.parse(e.data):e.data
 if(m.type==='player:currentTime'){let t=Math.floor(m.data.time??m.data.currentTime);if(t>1&&t<=current(active).duration&&progress(active)!==t){item(current(active)).pos=t>=current(active).duration-3?0:t;save()}}}catch{}
}
history.scrollRestoration='manual';window.onhashchange=route;draw();route()
