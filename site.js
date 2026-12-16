'use strict';
const $ = s => document.querySelector(s);
const scenes=[
 {id:'pilot',ref:'tea',label:'The pilot',title:'Tea house to airfield',n:4,source:'Figures 1 & 3',text:'A hand reaches for a note in the tea house. At the airfield, the same close-up frames a pilot fastening her helmet. Both sequences cut to a glance to the right, then widen to a doorway.',
 reference:['A man sits at a tea table','A hand reaches for a folded note','A man looks to the right','The man stands in a doorway'],
 result:['A pilot checks a windsock','Hands adjust a helmet strap','The pilot looks to the right','The pilot stands at the hangar entrance']},
 {id:'bridge',ref:'museum',label:'The bridge',title:'Museum to cable-stayed bridge',n:4,source:'Figure 1',text:'An aerial view gives way to a glimpse through trees. The camera moves closer to the structure and ends looking straight up.',
 reference:['A white museum seen above the trees','A glimpse through branches','The museum’s concentric exterior','Curving walls against the sky'],
 result:['An aerial view of a bridge','The bridge seen between tree trunks','A close view along the cables','Bridge cables converging overhead']},
 {id:'camera',ref:'yard',label:'The watch',title:'Kennel to ship’s bridge',n:3,source:'Figure 1',text:'A wide shot establishes the space. A close-up isolates the character’s reaction before the final view looks down a narrow passage.',
 reference:['A woman kneels beside a row of cages','A close-up of a woman looking down','A figure in the corridor between two rows of cages'],
 result:['An officer on the bridge of a ship','A close-up beside a telescope','An officer looking out to sea']},
 {id:'rock',ref:'ship',label:'The reflection',title:'Ferry to sea stack',n:3,source:'Figure S2',text:'The opening shot shows only an upside-down reflection. Both sequences then cut to sea level and finish on an opening in the subject.',
 reference:['A ferry reflected in rippling water','The ferry alongside a breakwater','The open bow of the ferry'],
 result:['A rock reflected in rippling water','A sea stack at water level','A natural opening in the rock']}
];
const baseNames={trans:'CineTrans',holo:'HoloCine',master:'MultiShotMaster',story:'StoryDiffusion + Wan-I2V'};
const params=new URLSearchParams(location.search);
let scene=scenes.find(s=>s.id===params.get('scene'))||scenes[0], shot=Math.max(1,Math.min(scene.n,parseInt(params.get('shot'),10)||1)), mode=params.get('view')==='pair'?'pair':'grid', modalKind='', modalModel='';
const choose=$('#baseline');
if(scene.id==='pilot' && [...choose.options].some(o=>o.value===params.get('model')))choose.value=params.get('model');
const svg=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const label=k=> k===scene.ref?'Reference':k===scene.id?'CineDive':baseNames[k];
const desc=(k,i)=>k===scene.ref?scene.reference[i-1]:k===scene.id?scene.result[i-1]:label(k)+' output for shot '+i;
const picture=(k,i)=>'<img src="'+k+i+'.webp" alt="'+desc(k,i)+'">';
const count=n=>String(n).padStart(2,'0');
function save(){
 const url=new URL(location.href);
 url.hash='gallery';url.searchParams.set('scene',scene.id);url.searchParams.set('view',mode);url.searchParams.set('shot',shot);
 if(choose.value)url.searchParams.set('model',choose.value);else url.searchParams.delete('model');
 try{history.replaceState(null,'',url)}catch{}
}
function row(k){
 const tag=k===scene.ref?'Reference frames':k===scene.id?'Generated frames':'Baseline';
 return '<div class="frameTop '+(k===scene.id?'ours':'')+'"><span>'+label(k)+'</span><small>'+tag+'</small></div><div class="filmrow '+(scene.n===3?'three':'')+'" style="--count:'+scene.n+'">'+Array.from({length:scene.n},(_,j)=>'<button class="still" data-k="'+k+'" data-i="'+(j+1)+'" aria-label="Enlarge '+label(k)+' shot '+(j+1)+'">'+picture(k,j+1)+'<span>Shot '+count(j+1)+'</span>'+svg('expand')+'</button>').join('')+'</div>'
}
function pair(k,large=false){
 return '<div class="pair">'+[scene.ref,k].map(w=>'<figure><figcaption>'+label(w)+'</figcaption>'+(large?picture(w,shot):'<button class="still" data-compare="'+k+'" data-k="'+w+'" data-i="'+shot+'" aria-label="Enlarge '+label(w)+'">'+picture(w,shot)+svg('expand')+'</button>')+'</figure>').join('')+'</div>'
}
function pager(){return '<div class="pager"><button class="prev" data-dir="-1" aria-label="Previous shot">'+svg('arrow')+'</button><span aria-live="polite">Shot '+count(shot)+' / '+count(scene.n)+'</span><button data-dir="1" aria-label="Next shot">'+svg('arrow')+'</button></div>'}
$('#scenes').innerHTML=scenes.map((s,i)=>'<button class="scene" data-scene="'+s.id+'"><img src="'+s.id+[1,1,2,2][i]+'.webp" alt=""><span><small>Scene '+count(i+1)+'</small>'+s.label+'</span></button>').join('');
function render(){
 document.querySelectorAll('.scene').forEach(b=>b.setAttribute('aria-pressed',b.dataset.scene===scene.id));
 $('#gridBtn').setAttribute('aria-pressed',mode==='grid');$('#pairBtn').setAttribute('aria-pressed',mode==='pair');
 $('#sceneTitle').textContent=scene.title;
 $('#compare').hidden=scene.id!=='pilot';
 const more=choose.value==='all'?Object.keys(baseNames):choose.value?[choose.value]:[];
 $('#board').innerHTML=mode==='grid'?[scene.ref,scene.id,...more].map(row).join(''):pair(scene.id)+pager()+more.map(k=>pair(k)).join('');
 $('#caption').innerHTML='<b>'+scene.source+' · Selected frames. </b>'+scene.text;
}
function update(){render();save()}
$('#scenes').onclick=e=>{const b=e.target.closest('[data-scene]');if(!b)return;scene=scenes.find(s=>s.id===b.dataset.scene);shot=1;choose.value='';update()};
$('#pairBtn').onclick=()=>{mode='pair';update()};$('#gridBtn').onclick=()=>{mode='grid';update()};choose.onchange=update;
const viewer=$('#viewer');
function enlarge(){
 $('#viewTitle').textContent=scene.title;
 $('#large').innerHTML=pair(modalModel,true)+pager()
}
function move(dir){
 shot=(shot-1+dir+scene.n)%scene.n+1;
 if(viewer.open){enlarge();save()}else update();
 const zone=viewer.open?$('#large'):$('#board');zone.querySelector('[data-dir="'+dir+'"]')?.focus({preventScroll:true})
}
$('#board').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.dir){move(+b.dataset.dir);return}
 shot=+b.dataset.i;modalKind='frames';modalModel=b.dataset.compare||(b.dataset.k===scene.ref?scene.id:b.dataset.k);
 enlarge();viewer.showModal();save()
};
$('#diagram').onclick=()=>{modalKind='diagram';$('#viewTitle').textContent='CineDive architecture';$('#large').innerHTML='<img src="architecture.webp" alt="Mixture-of-Transformers, shot-aligned attention and frame-wise flow timestep diagram">';viewer.showModal()};
$('#dismiss').onclick=()=>viewer.close();viewer.onclick=e=>{const b=e.target.closest('[data-dir]');if(b)move(+b.dataset.dir);else if(e.target===viewer && (e.clientX<viewer.getBoundingClientRect().left||e.clientX>viewer.getBoundingClientRect().right||e.clientY<viewer.getBoundingClientRect().top||e.clientY>viewer.getBoundingClientRect().bottom))viewer.close()};
viewer.onclose=()=>{if(modalKind==='frames'&&mode==='pair')render();modalKind=''};
document.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.altKey||e.metaKey||e.ctrlKey||e.target.tagName==='SELECT')return;
 if(modalKind==='frames'||(!viewer.open&&mode==='pair'&&$('#gallery').contains(document.activeElement))){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}
});
render();
const metrics=['Adherence','Edit alignment','Rhythm','Intra-shot','Inter-shot','Observed context','Aesthetics'];
const notes=['How closely framing, viewpoint and camera motion match the reference.','How accurately the sequence reproduces the editing relationships between successive shots.','How closely the relative duration of each shot matches the reference.','Visual consistency within each shot, evaluated with VBench.','Mean ViCLIP similarity between generated shots.','Similarity between generated shots and their corresponding observed clips.','Visual quality measured by the LAION aesthetic predictor.'];
const data=[
 ['CineDive',.844,.889,.908,.794,.491,.573,5.28],
 ['HoloCine',.795,.873,.865,.794,.478,null,4.99],
 ['MultiShotMaster',.768,.810,.875,.780,.425,.391,5.01],
 ['StoryDiffusion + Wan-I2V',.631,.615,.361,.775,.383,.432,5.15],
 ['CineTrans',.449,.159,.449,.755,.614,null,5.24]
];
const max=metrics.map((_,i)=>Math.max(...data.map(r=>r[i+1])));
$('#metrics').innerHTML='<th scope="col">Ranked by</th>'+metrics.map((m,i)=>'<th scope="col"><button data-col="'+i+'">'+m+' <span></span></button></th>').join('');
function sortScores(i){
 document.querySelectorAll('[data-col]').forEach((b,j)=>{b.closest('th').setAttribute('aria-sort',i===j?'descending':'none');b.querySelector('span').textContent=i===j?'↓':'↕'});
 $('#scores').innerHTML=data.slice().sort((a,b)=>(b[i+1]??-1)-(a[i+1]??-1)).map(r=>'<tr class="'+(r===data[0]?'ourrow':'')+'"><td>'+r[0]+'</td>'+r.slice(1).map((v,j)=>'<td class="'+(v===max[j]?'best':'')+'">'+(v===null?'—':v.toFixed(j===6?2:3))+'</td>').join('')+'</tr>').join('');
 $('#metricNote').textContent=metrics[i]+' · '+notes[i]
}
$('#metrics').onclick=e=>{const b=e.target.closest('button');if(b)sortScores(+b.dataset.col)};sortScores(0);
$('#copyBtn').onclick=async()=>{
 const status=$('#copyBtn span');
 try{await navigator.clipboard.writeText($('#bib').textContent);status.textContent='Copied!'}catch{
 const selection=getSelection();const range=document.createRange();range.selectNodeContents($('#bib'));selection.removeAllRanges();selection.addRange(range);status.textContent=document.execCommand('copy')?'Copied!':'Text selected'
 }
 setTimeout(()=>status.textContent='Copy BibTeX',2200)
};
const mobile=$('.mobile'),nav=$('nav');function menu(open){nav.classList.toggle('open',open);mobile.setAttribute('aria-expanded',open)}
mobile.onclick=()=>menu(!nav.classList.contains('open'));nav.onclick=()=>menu(false);document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
function active(){const links=[...nav.querySelectorAll('a')];let current=links.filter(l=>$(l.hash).getBoundingClientRect().top<innerHeight*.35).pop();if(scrollY+innerHeight>=document.documentElement.scrollHeight-3)current=links.at(-1);links.forEach(a=>a.classList.toggle('active',a===current))}
window.addEventListener('scroll',active,{passive:true});active();
