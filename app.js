'use strict';
const CATS=['Helmet','Jersey','Pants','Socks','Cleats','Accessories'], TAGS=['Home','Away','Alternate','Specialty','Universal'];
const RANDOM_MODES=['Home','Away','Alternates','Bowl/Specialty Home','Bowl/Specialty Away'];
const LEGACY_MODES=['Any','Alternate','Specialty'];
const modeFor=(mode,jersey)=>RANDOM_MODES.includes(mode)?mode:mode==='Alternate'?'Alternates':mode==='Specialty'?(isAwayJersey(jersey)?'Bowl/Specialty Away':'Bowl/Specialty Home'):'Home';
const pieceName=p=>String(p?.name||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const isHomeJersey=p=>!!p&&(p.id==='Jersey-Home'||['home','blue','temple blue','home jersey','blue jersey'].includes(pieceName(p)));
const isStandardAwayJersey=p=>!!p&&(p.id==='Jersey-Away'||['away','white','away jersey','white jersey'].includes(pieceName(p)));
function isAwayJersey(p){return !!p&&(isStandardAwayJersey(p)||p.tag==='Away'||/\b(away|white|ghost)\b/.test(pieceName(p))||['battlechrome','pillar of excellence'].includes(pieceName(p)));}
const isAlternateJersey=p=>!!p&&(['Jersey-nightmare','Jersey-volt'].includes(p.id)||['nightmare','volt','nightmare jersey','volt jersey'].includes(pieceName(p)));
const isChromeHelmet=p=>!!p&&(/chrome|steel and honor/.test(pieceName(p))||p.id==='Helmet-steel-and-honor');
const $=s=>document.querySelector(s), main=$('#main'), modal=$('#dialog'), body=$('#modal-body');
const uid=()=>crypto.randomUUID(), esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=x=>'<svg aria-hidden="true"><use href="#'+x+'"/></svg>';
const placeholder=(cat,tag)=>({id:cat+'-'+tag,cat,name:tag+' placeholder',tag,image:'',placeholder:true});
function init(){const pieces=CATS.flatMap(cat=>['Home','Away','Alternate'].map(tag=>placeholder(cat,tag)));return {version:1,pieces,combos:[],history:[],selection:Object.fromEntries(CATS.map(c=>[c,c+'-Home'])),locks:{},filter:'Home',exclude:false};}
const BUILTIN_CATALOG=[
 {id:'Helmet-Home',cat:'Helmet',name:'Home',tag:'Home',image:'./artwork/helmet-home.png',placeholder:false},
 {id:'Helmet-Away',cat:'Helmet',name:'Away',tag:'Away',image:'./artwork/helmet-away.png',placeholder:false},
 {id:'Helmet-nightmare',cat:'Helmet',name:'Nightmare',tag:'Alternate',image:'./artwork/helmet-nightmare.png',placeholder:false},
 {id:'Helmet-volt',cat:'Helmet',name:'Volt',tag:'Alternate',image:'./artwork/helmet-volt.png',placeholder:false},
 {id:'Helmet-steel-and-honor',cat:'Helmet',name:'Steel and Honor',tag:'Alternate',image:'./artwork/helmet-steel-and-honor.png',placeholder:false},
 {id:'Jersey-Home',cat:'Jersey',name:'Home',tag:'Home',image:'./artwork/jersey-home.png',placeholder:false},
 {id:'Jersey-Away',cat:'Jersey',name:'Away',tag:'Away',image:'./artwork/jersey-away.png',placeholder:false},
 {id:'Jersey-nightmare',cat:'Jersey',name:'Nightmare',tag:'Alternate',image:'./artwork/jersey-nightmare.png',placeholder:false},
 {id:'Jersey-volt',cat:'Jersey',name:'Volt',tag:'Alternate',image:'./artwork/jersey-volt.png',placeholder:false},
 {id:'Jersey-steel-and-honor',cat:'Jersey',name:'Steel and Honor',tag:'Alternate',image:'./artwork/jersey-steel-and-honor.png',placeholder:false},
 {id:'Pants-Home',cat:'Pants',name:'Home',tag:'Home',image:'./artwork/pants-home.png',placeholder:false},
 {id:'Pants-Away',cat:'Pants',name:'Away',tag:'Away',image:'./artwork/pants-away.png',placeholder:false},
 {id:'Pants-nightmare',cat:'Pants',name:'Nightmare',tag:'Alternate',image:'./artwork/pants-nightmare.png',placeholder:false},
 {id:'Pants-volt',cat:'Pants',name:'Volt',tag:'Alternate',image:'./artwork/pants-volt.png',placeholder:false},
 {id:'Pants-steel-and-honor',cat:'Pants',name:'Steel and Honor',tag:'Alternate',image:'./artwork/pants-steel-and-honor.png',placeholder:false},
 {id:'Socks-Home',cat:'Socks',name:'Home',tag:'Home',image:'./artwork/socks-home.png',placeholder:false},
 {id:'Socks-Away',cat:'Socks',name:'Away',tag:'Away',image:'./artwork/socks-away.png',placeholder:false},
 {id:'Socks-nightmare',cat:'Socks',name:'Nightmare',tag:'Alternate',image:'./artwork/socks-nightmare.png',placeholder:false},
 {id:'Socks-volt',cat:'Socks',name:'Volt',tag:'Alternate',image:'./artwork/socks-volt.png',placeholder:false},
 {id:'Socks-steel-and-honor',cat:'Socks',name:'Steel and Honor',tag:'Alternate',image:'./artwork/socks-steel-and-honor.png',placeholder:false},
 {id:'Cleats-Home',cat:'Cleats',name:'Blue',tag:'Home',image:'./artwork/cleats-blue.png',placeholder:false},
 {id:'Cleats-Away',cat:'Cleats',name:'White',tag:'Away',image:'./artwork/cleats-white.png',placeholder:false},
 {id:'Cleats-black',cat:'Cleats',name:'Black',tag:'Alternate',image:'./artwork/cleats-black.png',placeholder:false},
 {id:'Cleats-yellow',cat:'Cleats',name:'Yellow',tag:'Alternate',image:'./artwork/cleats-yellow.png',placeholder:false},
 {id:'Cleats-white-blue',cat:'Cleats',name:'White/Blue',tag:'Away',image:'./artwork/cleats-white-blue.png',placeholder:false}
];
const LEGACY_ART=new Map(BUILTIN_CATALOG.filter(p=>p.cat==='Helmet').map(p=>[p.image.replace(/\.png$/,'.jpeg'),p.image]));
function installCategory(target,cat){
 const built=BUILTIN_CATALOG.filter(p=>p.cat===cat).map(p=>{const old=target.pieces.find(x=>x.id===p.id);return old&&!old.placeholder?old:{...p};});
 const ids=new Set(built.map(p=>p.id));
 const used=new Set(target.combos.flatMap(c=>Object.values(c.selection)));
 target.pieces=[...built,...target.pieces.filter(p=>!ids.has(p.id)&&(!p.placeholder||p.cat!==cat||used.has(p.id)))];
 if(!built.some(p=>p.id===target.selection[cat])&&!target.pieces.some(p=>p.id===target.selection[cat]&&!p.placeholder))target.selection[cat]=built[0].id;
}
function mergeCatalog(target){
 let changed=false;
 const mode=modeFor(target.filter,target.pieces.find(p=>p.cat==='Jersey'&&p.id===target.selection.Jersey));if(mode!==target.filter){target.filter=mode;changed=true;}
 if(!Array.isArray(target.history)){target.history=[];changed=true;}
 const version=target.catalogVersion||0;
 for(const p of target.pieces){if(LEGACY_ART.has(p.image)){p.image=LEGACY_ART.get(p.image);changed=true;}}
 if(version<1){installCategory(target,'Helmet');changed=true;}
 if(version<3){installCategory(target,'Jersey');changed=true;}
 if(version<4){installCategory(target,'Pants');changed=true;}
 if(version<5){installCategory(target,'Socks');changed=true;}
 if(version<6){installCategory(target,'Cleats');target.catalogVersion=6;changed=true;}
 return changed;
}

let state=init(),tab='studio',category='Helmet',savedOnly=false,editing=null,historySeason=null,db,storageOK=true,toastTimer,queue=Promise.resolve();
const get=id=>state.pieces.find(p=>p.id===id), list=cat=>{const all=state.pieces.filter(p=>p.cat===cat);const actual=all.filter(p=>!p.placeholder);return actual.length?actual:all}, active=cat=>get(state.selection[cat])||list(cat)[0], isImage=x=>typeof x==='string'&&(BUILTIN_CATALOG.some(p=>p.image===x)||LEGACY_ART.has(x)||/^data:image\/(png|jpeg|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/.test(x));
function openDB(){return new Promise((res,rej)=>{const r=indexedDB.open('TempleUniformStudio',1);r.onupgradeneeded=()=>r.result.createObjectStore('data');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});}
function read(){return new Promise((res,rej)=>{let r=db.transaction('data').objectStore('data').get('state');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});}
function persist(){const snapshot=structuredClone(state);if(!db){toast('Storage unavailable; export a backup.');return Promise.resolve(false)}queue=queue.catch(()=>{}).then(()=>new Promise((res,rej)=>{let tx=db.transaction('data','readwrite');tx.objectStore('data').put(snapshot,'state');tx.oncomplete=()=>res(true);tx.onerror=tx.onabort=()=>rej(tx.error);})).catch(()=>{toast('Could not save data. Export a backup now.');return false});return queue;}
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),3200);}
function normalize(){state.filter=modeFor(state.filter,get(state.selection.Jersey));for(const c of CATS){if(!get(state.selection[c])||get(state.selection[c]).cat!==c)state.selection[c]=list(c)[0]?.id;}}
function artwork(p,cat){return '<div class="art">'+(p&&isImage(p.image)?'<img alt="'+esc(p.name)+'" src="'+p.image+'">':'<div class="placeholder">'+icon('photo')+'<strong>'+esc(cat||p?.cat||'Equipment')+' artwork</strong><span>Awaiting upload</span></div>')+'</div>'}
function render(){normalize();document.querySelectorAll('nav button').forEach(b=>{b.classList.toggle('active',b.dataset.tab===tab);b.setAttribute('aria-current',b.dataset.tab===tab?'page':'false')});$('#actions').innerHTML=tab==='studio'?'<div class="action-bar"><div class="action-inner"><button class="primary" data-act="random">'+icon('shuffle')+' Randomize</button><button class="accent" data-act="save">'+icon('bookmark')+' '+(editing?'Update Combo':'Save Combo')+'</button></div></div>':'';
 if(tab==='studio')studio();if(tab==='locker'||tab==='manage')locker();if(tab==='saved')saved();if(tab==='history')history();}
function studio(){
 const visibleCats=CATS.filter(cat=>cat!=='Accessories'||list(cat).some(p=>!p.placeholder));
 const row=cat=>{
  const p=active(cat),options=list(cat),disabled=options.length<2?' disabled':'';
  return '<div class="uniform-row" data-piece="'+cat.toLowerCase()+'"><button class="side-arrow" data-act="prev" data-cat="'+cat+'" aria-label="Previous '+cat+'"'+disabled+'>‹</button><button class="preview-piece" data-act="gallery" data-cat="'+cat+'" aria-label="Browse '+cat+': '+esc(p?.name||'No artwork')+'" title="'+esc(p?.name||'No artwork')+'">'+artwork(p,cat)+'</button><button class="side-arrow" data-act="next" data-cat="'+cat+'" aria-label="Next '+cat+'"'+disabled+'>›</button></div>';
 };
 main.innerHTML='<section class="uniform-stage'+(visibleCats.length===6?' has-accessories':'')+'" aria-label="Complete uniform preview">'+visibleCats.map(row).join('')+'</section>'+
 (editing?'<div class="note">Editing '+esc(state.combos.find(c=>c.id===editing)?.name)+' <button data-act="cancel-edit">New combo</button></div>':'')+
 '<div class="filter studio-filter"><label for="filter">Randomizer</label><select id="filter" class="grow">'+RANDOM_MODES.map(t=>'<option value="'+t+'" '+(state.filter===t?'selected':'')+'>'+t.toUpperCase()+'</option>').join('')+'</select><button data-act="filters" aria-label="Randomizer filters and piece locks">'+icon('settingsIcon')+'</button></div>';
}
function tile(p,mode){return '<div class="tile '+(state.selection[p.cat]===p.id?'selected':'')+'">'+artwork(p,p.cat)+'<strong>'+esc(p.name)+'</strong><div class="sub">'+esc(p.tag)+(p.placeholder?' · Placeholder':'')+'</div><div class="row">'+(mode==='manage'?'<button data-act="edit-piece" data-id="'+esc(p.id)+'">'+(p.placeholder?'Add artwork':'Edit')+'</button>': '<button data-act="pick" data-id="'+esc(p.id)+'">'+(state.selection[p.cat]===p.id?'Selected':'Select')+'</button>')+'</div></div>'}
function catTabs(){return '<div class="tabs" aria-label="Equipment categories">'+CATS.map(c=>'<button data-act="category" data-cat="'+c+'" class="'+(c===category?'active':'')+'">'+c+'</button>').join('')+'</div>'}
function locker(){const manage=tab==='manage', items=manage?state.pieces.filter(p=>p.cat===category):list(category);main.innerHTML='<div class="section-head row spread"><div class="grow"><h1>'+(manage?'Artwork manager':'Equipment locker')+'</h1><p class="sub">'+(manage?'Upload, replace, name and categorize your equipment.':'Browse equipment by category and select a piece for your build.')+'</p></div>'+(manage?'<button class="accent" data-act="add-piece">+ Add</button>':'')+'</div>'+catTabs()+(manage?'<p class="note">Add your own PNG, JPEG or WebP artwork. Real artwork replaces placeholders in the studio automatically.</p>':'')+'<div class="gallery">'+items.map(p=>tile(p,manage?'manage':'locker')).join('')+'</div>';}
function saved(){const combos=state.combos.filter(c=>!savedOnly||c.favorite);main.innerHTML='<div class="section-head"><h1>Saved combinations</h1><p class="sub">'+state.combos.length+' saved uniform'+(state.combos.length===1?'':'s')+'</p></div><div class="tabs"><button data-act="all-saved" class="'+(!savedOnly?'active':'')+'">All</button><button data-act="favorites" class="'+(savedOnly?'active':'')+'">Favorites</button></div>'+(combos.length?combos.map(c=>'<article class="saved-card"><div class="row spread"><div class="grow"><h2>'+esc(c.name)+'</h2><p class="sub">'+esc(c.tag)+' · '+new Date(c.updated).toLocaleDateString()+'</p></div><button class="star '+(c.favorite?'on':'')+'" data-act="favorite" data-id="'+esc(c.id)+'" aria-label="'+(c.favorite?'Remove favorite':'Add favorite')+'">'+(c.favorite?'★':'☆')+'</button></div><div class="thumbs">'+CATS.map(cat=>artwork(get(c.selection[cat]),cat)).join('')+'</div><p class="sub">'+CATS.map(cat=>esc(get(c.selection[cat])?.name||'Missing '+cat)).join(' · ')+'</p><div class="row wrap"><button class="primary" data-act="edit-combo" data-id="'+esc(c.id)+'">Edit</button><button data-act="load" data-id="'+esc(c.id)+'">Load</button><button data-act="duplicate" data-id="'+esc(c.id)+'">Duplicate</button><button data-act="log-game" data-id="'+esc(c.id)+'">Log Game</button><button class="danger" data-act="delete-combo" data-id="'+esc(c.id)+'">Delete</button></div></article>').join(''):'<div class="empty"><h2>'+(savedOnly?'No favorites yet':'No saved combinations yet')+'</h2><p class="sub">Create a uniform in the studio, then tap Save Combo.</p><button class="primary" data-tab="studio">Open studio</button></div>');}
function uniformSnapshot(selection){return CATS.map(cat=>{const p=get(selection[cat]);return p?{...p}:placeholder(cat,'Home')})}
function historyArtwork(pieces,large=false){
 const shown=pieces.filter(p=>p.cat!=='Accessories'||!p.placeholder);
 return '<div class="history-uniform '+(large?'history-uniform-large':'')+(shown.length===6?' has-accessories':'')+'" aria-label="Recorded uniform">'+shown.map(p=>'<div data-piece="'+p.cat.toLowerCase()+'">'+artwork(p,p.cat)+'</div>').join('')+'</div>';
}
function historyPieces(pieces){return pieces.filter(p=>p.cat!=='Accessories'||!p.placeholder).map(p=>'<div><dt>'+esc(p.cat)+'</dt><dd>'+esc(p.name)+'</dd></div>').join('')}
function historyOrder(a,b){if(a.season!==b.season)return b.season-a.season;if(a.date&&b.date&&a.date!==b.date)return a.date.localeCompare(b.date);return a.week.localeCompare(b.week,undefined,{numeric:true,sensitivity:'base'})||a.created-b.created}
function historyDate(d){return d?new Date(d+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}):''}
function history(){
 const seasons=[...new Set(state.history.map(g=>g.season))].sort((a,b)=>b-a);
 if(historySeason===null)historySeason=String(state.currentSeason??(seasons.length?seasons[0]:new Date().getFullYear()));
 const options=[...new Set([...seasons.map(String),...(state.currentSeason?[String(state.currentSeason)]:[]),...(historySeason==='all'?[]:[historySeason])])].sort((a,b)=>Number(b)-Number(a));
 const games=state.history.filter(g=>historySeason==='all'||String(g.season)===historySeason).sort(historyOrder);
 main.innerHTML='<div class="section-head row spread"><div class="grow"><h1>Season History</h1><p class="sub">Your game-by-game uniform catalog.</p></div><button class="accent" data-act="log-game">+ Log Game</button></div><div class="filter"><label for="history-season">Season</label><select id="history-season" class="grow"><option value="all" '+(historySeason==='all'?'selected':'')+'>All seasons</option>'+options.map(y=>'<option value="'+esc(y)+'" '+(historySeason===y?'selected':'')+'>'+esc(y)+' Season</option>').join('')+'</select><button class="season-set" data-act="set-season">Set year</button><span class="sub history-count">'+games.length+' game'+(games.length===1?'':'s')+'</span></div>'+
 (games.length?games.map(g=>'<article class="history-card"><div class="history-card-top">'+historyArtwork(g.pieces)+'<div class="grow"><p class="history-kicker">'+esc(g.season)+' · '+esc(g.week)+'</p><h2>'+esc(g.venue==='Away'?'at ':'vs. ')+esc(g.opponent)+'</h2><p class="sub">'+esc(g.venue)+(g.date?' · '+esc(historyDate(g.date)):'')+'</p>'+(g.result?'<p class="history-score">'+esc(g.result)+'</p>':'')+'<p class="history-combo">'+esc(g.comboName)+'</p><dl class="history-pieces">'+historyPieces(g.pieces)+'</dl></div></div><div class="row history-actions"><button class="primary" data-act="view-game" data-id="'+esc(g.id)+'">View Uniform</button><button data-act="edit-game" data-id="'+esc(g.id)+'">Edit</button><button class="danger" data-act="delete-game" data-id="'+esc(g.id)+'">Delete</button></div></article>').join(''):'<div class="empty"><h2>No games logged'+(historySeason==='all'?'':' for '+esc(historySeason))+'</h2><p class="sub">Record your first game using your current uniform or a saved combination.</p><button class="primary" data-act="log-game">Log first game</button></div>');
}
function seasonDialog(){show('Set Dynasty season','<form id="season-form"><div class="field"><label for="dynasty-season">Current Dynasty year</label><input id="dynasty-season" type="number" inputmode="numeric" min="1900" max="2200" step="1" required value="'+esc(state.currentSeason??(historySeason&&historySeason!=='all'?Number(historySeason):new Date().getFullYear()))+'"></div><p class="sub">Past games stay in their original seasons. The new year becomes your default for logging games.</p><button class="accent full" type="submit">Set season</button></form>');}
function gameSource(source,record){
 if(source==='keep'&&record)return {pieces:record.pieces.map(p=>({...p})),comboName:record.comboName};
 if(source.startsWith('combo:')){const c=state.combos.find(c=>c.id===source.slice(6));if(c)return {pieces:uniformSnapshot(c.selection),comboName:c.name};}
 return {pieces:uniformSnapshot(state.selection),comboName:'Studio combination'};
}
function gameDialog(record=null,comboId=''){
 const selected=record?'keep':comboId?'combo:'+comboId:'current';
 const defaultSeason=record?.season||(historySeason&&historySeason!=='all'?Number(historySeason):(state.currentSeason??new Date().getFullYear()));
 show(record?'Edit game':'Log game','<form id="game-form" data-id="'+esc(record?.id||'')+'"><div class="game-form-grid"><div class="field"><label for="game-season">Season</label><input id="game-season" type="number" min="1900" max="2200" required value="'+esc(defaultSeason)+'"></div><div class="field"><label for="game-week">Week / round</label><input id="game-week" required maxlength="50" placeholder="Week 1, Rose Bowl…" value="'+esc(record?.week||'')+'"></div></div><div class="field"><label for="game-opponent">Opponent</label><input id="game-opponent" required maxlength="100" placeholder="e.g. Texas A&amp;M" value="'+esc(record?.opponent||'')+'"></div><div class="game-form-grid"><div class="field"><label for="game-venue">Location</label><select id="game-venue">'+['Home','Away','Neutral'].map(v=>'<option '+(v===(record?.venue||'Home')?'selected':'')+'>'+v+'</option>').join('')+'</select></div><div class="field"><label for="game-date">Date (optional)</label><input id="game-date" type="date" value="'+esc(record?.date||'')+'"></div></div><div class="field"><label for="game-result">Result / score (optional)</label><input id="game-result" maxlength="60" placeholder="e.g. W 31–24" value="'+esc(record?.result||'')+'"></div><div class="field"><label for="game-source">Uniform worn</label><select id="game-source">'+(record?'<option value="keep" selected>Keep recorded uniform</option>':'')+'<option value="current" '+(selected==='current'?'selected':'')+'>Current studio combination</option>'+state.combos.map(c=>'<option value="combo:'+esc(c.id)+'" '+(selected==='combo:'+c.id?'selected':'')+'>'+esc(c.name)+'</option>').join('')+'</select></div><div id="game-preview">'+historyArtwork(gameSource(selected,record).pieces)+'</div><div class="field"><label for="game-notes">Notes (optional)</label><textarea id="game-notes" rows="3" maxlength="1000" placeholder="Rivalry, bowl game, special occasion…">'+esc(record?.notes||'')+'</textarea></div><button class="accent full" type="submit">'+(record?'Update game':'Save game')+'</button></form>');
}
function viewGame(g){
 show((g.venue==='Away'?'at ':'vs. ')+g.opponent,'<p class="sub">'+esc(g.season)+' · '+esc(g.week)+' · '+esc(g.venue)+(g.date?' · '+esc(historyDate(g.date)):'')+'</p>'+(g.result?'<p class="history-score">'+esc(g.result)+'</p>':'')+historyArtwork(g.pieces,true)+'<h3>'+esc(g.comboName)+'</h3><dl class="history-pieces detail-pieces">'+historyPieces(g.pieces)+'</dl>'+(g.notes?'<p class="note preserved">'+esc(g.notes)+'</p>':'')+'<button class="full" data-act="edit-game" data-id="'+esc(g.id)+'">Edit game</button>');
}
function validHistory(entries){
 if(!Array.isArray(entries))return false;const ids=new Set();
 return entries.every(g=>{if(!g||typeof g.id!=='string'||ids.has(g.id)||!Number.isInteger(g.season)||g.season<1900||g.season>2200||!['Home','Away','Neutral'].includes(g.venue)||!Number.isFinite(g.created)||!Number.isFinite(g.updated)||!['week','opponent','date','result','notes','comboName'].every(k=>typeof g[k]==='string')||!g.week.trim()||!g.opponent.trim()||!Array.isArray(g.pieces)||g.pieces.length!==CATS.length||!CATS.every((cat,i)=>{const p=g.pieces[i];return p&&p.cat===cat&&typeof p.name==='string'&&typeof p.placeholder==='boolean'&&(p.image===''||isImage(p.image))}))return false;ids.add(g.id);return true});
}

function show(title,html){$('#modal-title').textContent=title;body.innerHTML=html;if(!modal.open)modal.showModal();}
function close(){if(modal.open)modal.close();}
function navigate(t){tab=t;render();window.scrollTo(0,0);}
function cycle(cat,dir){const all=list(cat);if(!all.length)return;let i=all.findIndex(p=>p.id===state.selection[cat]);state.selection[cat]=all[(i+dir+all.length)%all.length].id;persist();render();}
function jerseyPool(pieces,mode){
 const jerseys=pieces.filter(p=>p.cat==='Jersey'&&!p.placeholder);
 const canonical=(id,test)=>{const preferred=jerseys.find(p=>p.id===id);return preferred?[preferred]:jerseys.filter(test);};
 if(mode==='Home')return canonical('Jersey-Home',isHomeJersey);
 if(mode==='Away')return canonical('Jersey-Away',isStandardAwayJersey);
 if(mode==='Alternates')return jerseys.filter(isAlternateJersey);
 if(mode==='Bowl/Specialty Away')return jerseys.filter(isAwayJersey);
 return jerseys.filter(p=>!isAwayJersey(p));
}
function selectRandom(pool,current,rng=Math.random){
 const alternatives=pool.filter(p=>p.id!==current);
 const choices=alternatives.length?alternatives:pool;
 return choices[Math.floor(rng()*choices.length)];
}
function randomizeSelection(target,rng=Math.random){
 const mode=modeFor(target.filter,target.pieces.find(p=>p.id===target.selection.Jersey)),specialty=mode.startsWith('Bowl/Specialty');
 const jerseys=jerseyPool(target.pieces,mode);
 if(!jerseys.length)return {changed:0,missing:['Jersey'],blocked:true,jerseyOverride:false};
 let changed=0,missing=[],jerseyOverride=false;
 for(const cat of CATS){
  const current=target.selection[cat];let pool;
  if(cat==='Jersey'){
   pool=jerseys;
   if(target.locks[cat]&&pool.some(p=>p.id===current))continue;
   if(target.locks[cat])jerseyOverride=true;
  }else{
   if(target.locks[cat])continue;
   pool=target.pieces.filter(p=>p.cat===cat&&!p.placeholder&&(specialty||!target.exclude||p.tag!=='Specialty'));
   if(!pool.length){if(cat!=='Accessories')missing.push(cat);continue;}
   if(specialty&&cat==='Helmet'){
    const chrome=pool.filter(isChromeHelmet),other=pool.filter(p=>!isChromeHelmet(p));
    // Chrome is preferred, but special games can occasionally use another helmet.
    if(chrome.length)pool=(!other.length||rng()<.85)?chrome:other;
   }
  }
  const next=selectRandom(pool,current,rng);
  if(next&&next.id!==current){target.selection[cat]=next.id;changed++;}
 }
 return {changed,missing,blocked:false,jerseyOverride};
}
function randomize(){
 const r=randomizeSelection(state);
 if(r.blocked){toast('No eligible jersey for '+state.filter+'. Check the artwork names and uniform types.');return;}
 persist();render();
 toast(r.missing.length?'No eligible '+r.missing.join(', ')+'; kept existing.':r.jerseyOverride?'New combo generated; jersey adjusted to match the mode.':r.changed?'New combo generated':'No other eligible pieces. Check locks and filters.');
}
function saveDialog(){let c=state.combos.find(c=>c.id===editing);show(c?'Update combination':'Save combination','<form id="combo-form"><div class="field"><label for="combo-name">Combination name</label><input id="combo-name" required maxlength="80" placeholder="e.g. Warhawk Classic" value="'+esc(c?.name||'')+'"></div><div class="field"><label for="combo-tag">Category</label><select id="combo-tag">'+['Home','Away','Alternate','Rivalry','Championship','Specialty'].map(t=>'<option '+(c?.tag===t?'selected':'')+'>'+t+'</option>').join('')+'</select></div><button class="accent full" type="submit">'+(c?'Update Combo':'Save Combo')+'</button></form>');}
function pieceDialog(p){show(p?'Edit equipment':'Upload equipment','<form id="piece-form" data-id="'+esc(p?.id||'')+'"><div class="field"><label for="piece-name">Name</label><input id="piece-name" required maxlength="100" value="'+esc(p&&!p.placeholder?p.name:'')+'" placeholder="e.g. Vintage Flight"></div><div class="field"><label for="piece-cat">Equipment category</label><select id="piece-cat" '+(p?'disabled':'')+'>'+CATS.map(c=>'<option '+((p?.cat||category)===c?'selected':'')+'>'+c+'</option>').join('')+'</select></div><div class="field"><label for="piece-tag">Uniform type</label><select id="piece-tag">'+TAGS.map(t=>'<option '+(p?.tag===t?'selected':'')+'>'+t+'</option>').join('')+'</select></div><div class="field"><label for="piece-file">'+(p?.image?'Replace artwork (optional)':'Artwork image')+'</label><input id="piece-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" '+(!p?.image?'required':'')+'></div>'+(p?.image?artwork(p,p.cat):'')+'<button class="accent full" type="submit">Save equipment</button>'+(p&&!p.placeholder?'<button type="button" class="danger full" data-act="delete-piece" data-id="'+esc(p.id)+'">Delete equipment</button>':'')+'</form>');}
function fileData(file){return new Promise((res,rej)=>{let r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file);});}
function settings(){show('Settings & backup','<div class="settings-list"><h3>Install on iPhone</h3><p class="sub">Open this site in Safari, tap Share, then Add to Home Screen. Enable Open as Web App if prompted.</p><h3>Data & artwork</h3><p class="sub">Your equipment, saved combinations, and season history are stored on this device. Export a backup before clearing browser data or switching devices.</p><button data-act="export">Export backup</button><button data-act="import">Restore backup</button><input id="restore-file" hidden type="file" accept=".json,application/json"><button data-act="request-persist">Protect local storage</button><p class="notice">Storage protection depends on your browser. Backups include all uploaded artwork and logged games.</p></div>');}
function validate(x){if(!x||(x.currentSeason!==undefined&&(!Number.isInteger(x.currentSeason)||x.currentSeason<1900||x.currentSeason>2200))||(x.history!==undefined&&!validHistory(x.history))||x.version!==1||!Array.isArray(x.pieces)||!Array.isArray(x.combos)||!x.selection||!x.locks||![...RANDOM_MODES,...LEGACY_MODES].includes(x.filter))return false;let ids=new Set();for(const p of x.pieces){if(!p||typeof p.id!=='string'||ids.has(p.id)||!CATS.includes(p.cat)||typeof p.name!=='string'||!p.name.trim()||!TAGS.includes(p.tag)||typeof p.placeholder!=='boolean'||(p.image!==''&&!isImage(p.image)))return false;ids.add(p.id)}if(CATS.some(c=>!x.pieces.some(p=>p.cat===c)))return false;let comboIds=new Set();for(const c of x.combos){if(!c||typeof c.id!=='string'||comboIds.has(c.id)||typeof c.name!=='string'||typeof c.tag!=='string'||!c.selection||typeof c.favorite!=='boolean'||!Number.isFinite(c.updated)||CATS.some(cat=>!x.pieces.some(p=>p.id===c.selection[cat]&&p.cat===cat)))return false;comboIds.add(c.id)}return true;}
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='settings'){settings();return}if(b.id==='close'){close();return}if(b.dataset.tab){close();navigate(b.dataset.tab);return}const {act,cat,id}=b.dataset;if(!act)return;const c=state.combos.find(x=>x.id===id);switch(act){
case 'prev':cycle(cat,-1);break;case 'next':cycle(cat,1);break;
case 'lock':state.locks[cat]=!state.locks[cat];persist();render();break;
case 'gallery':show('Choose '+cat.toLowerCase(),'<div class="gallery">'+list(cat).map(p=>tile(p,'locker')).join('')+'</div>');break;
case 'pick':{const p=get(id);if(!p)break;state.selection[p.cat]=p.id;persist();close();if(tab==='studio')render();else navigate('studio');break}
case 'set-season':seasonDialog();break;
case 'log-game':gameDialog(null,id||'');break;
case 'view-game':{const g=state.history.find(x=>x.id===id);if(g)viewGame(g);break}
case 'edit-game':{const g=state.history.find(x=>x.id===id);if(g)gameDialog(g);break}
case 'delete-game':{const g=state.history.find(x=>x.id===id);if(g&&confirm('Delete the game against '+g.opponent+' from history?')){state.history=state.history.filter(x=>x.id!==id);await persist();render();toast('Game removed from history')}break}
case 'random':randomize();break;case 'save':saveDialog();break;
case 'filters':show('Randomizer filters','<div class="field"><label for="exclude">Specialty equipment</label><select id="exclude"><option value="false" '+(!state.exclude?'selected':'')+'>Include specialty pieces</option><option value="true" '+(state.exclude?'selected':'')+'>Exclude specialty pieces</option></select></div><h3>Lock equipment</h3><div class="lock-list">'+CATS.map(cat=>'<label class="lock-option"><input type="checkbox" data-lock-cat="'+cat+'" '+(state.locks[cat]?'checked':'')+'><span>'+cat+'</span></label>').join('')+'</div><p class="sub">Piece locks are respected, except the jersey changes if needed to match the selected mode. Specialty modes ignore the specialty exclusion and favor chrome helmets. For specialty away, tag light jerseys Away or use Away/White in their names.</p><button class="accent full" data-act="close-modal">Done</button>');break;
case 'close-modal':close();break;case 'cancel-edit':editing=null;render();break;
case 'category':category=cat;render();break;case 'all-saved':savedOnly=false;render();break;case 'favorites':savedOnly=true;render();break;
case 'favorite':if(c){c.favorite=!c.favorite;persist();render()}break;
case 'edit-combo':case 'load':if(c){state.selection={...c.selection};editing=act==='edit-combo'?id:null;persist();navigate('studio')}break;
case 'duplicate':if(c){state.combos.unshift({...structuredClone(c),id:uid(),name:c.name+' (copy)',updated:Date.now()});persist();render();toast('Combination duplicated')}break;
case 'delete-combo':if(c&&confirm('Delete "'+c.name+'"?')){state.combos=state.combos.filter(x=>x.id!==id);if(editing===id)editing=null;persist();render()}break;
case 'add-piece':pieceDialog(null);break;case 'edit-piece':pieceDialog(get(id));break;
case 'delete-piece':{const p=get(id);if(!p)break;if(state.combos.some(x=>Object.values(x.selection).includes(id))){toast('This piece is in a saved combo. Remove that combo first.');break}if(!confirm('Delete '+p.name+'?'))break;state.pieces=state.pieces.filter(x=>x.id!==id);if(!state.pieces.some(x=>x.cat===p.cat))state.pieces.push(placeholder(p.cat,'Home'));normalize();persist();close();render();break}
case 'export':{let a=document.createElement('a');let u=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));a.href=u;a.download='temple-uniform-studio-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),5000);toast('Backup exported');break}
case 'import':$('#restore-file').click();break;
case 'request-persist':{try{let ok=await navigator.storage.persist();toast(ok?'Persistent storage granted':'Browser did not grant storage protection')}catch{toast('Storage protection is unavailable')}break}
}});
document.addEventListener('change',async e=>{if(e.target.id==='history-season'){historySeason=e.target.value;render();return}if(e.target.id==='game-source'){const g=state.history.find(x=>x.id===$('#game-form').dataset.id);$('#game-preview').innerHTML=historyArtwork(gameSource(e.target.value,g).pieces);return}if(e.target.dataset.lockCat&&CATS.includes(e.target.dataset.lockCat)){state.locks[e.target.dataset.lockCat]=e.target.checked;persist()}if(e.target.id==='filter'){state.filter=modeFor(e.target.value,get(state.selection.Jersey));persist()}if(e.target.id==='exclude'){state.exclude=e.target.value==='true';persist()}if(e.target.id==='restore-file'){let f=e.target.files[0];if(!f)return;try{let x=JSON.parse(await f.text());if(!validate(x))throw Error('Invalid backup');if(!confirm('Restore this backup? It replaces all current equipment, combinations and season history.'))return;state=x;mergeCatalog(state);editing=null;historySeason=null;normalize();await persist();close();render();toast('Backup restored')}catch{toast('Unable to restore: invalid or unreadable backup.')}finally{e.target.value=''}}});
document.addEventListener('submit',async e=>{if(e.target.id==='season-form'){e.preventDefault();const year=Number($('#dynasty-season').value);if(!Number.isInteger(year)||year<1900||year>2200){toast('Enter a season between 1900 and 2200');return}state.currentSeason=year;historySeason=String(year);const ok=await persist();close();render();if(ok)toast('Dynasty season set to '+year);return}if(e.target.id==='game-form'){e.preventDefault();const old=state.history.find(x=>x.id===e.target.dataset.id),season=Number($('#game-season').value),week=$('#game-week').value.trim(),opponent=$('#game-opponent').value.trim();if(!week||!opponent||!Number.isInteger(season)||season<1900||season>2200){toast('Enter a valid season, week and opponent');return}const data={id:old?.id||uid(),season,week,opponent,venue:$('#game-venue').value,date:$('#game-date').value,result:$('#game-result').value.trim(),notes:$('#game-notes').value.trim(),...gameSource($('#game-source').value,old),created:old?.created||Date.now(),updated:Date.now()};if(old)Object.assign(old,data);else state.history.push(data);historySeason=String(season);const ok=await persist();close();navigate('history');if(ok)toast('Game saved to season history');return}if(e.target.id==='combo-form'){e.preventDefault();const name=$('#combo-name').value.trim();if(!name){toast('Enter a combination name');return}let c=state.combos.find(c=>c.id===editing);let data={name,tag:$('#combo-tag').value,selection:{...state.selection},updated:Date.now()};if(c)Object.assign(c,data);else state.combos.unshift({id:uid(),favorite:false,...data});editing=null;const ok=await persist();close();render();if(ok)toast('Combination saved')}
if(e.target.id==='piece-form'){e.preventDefault();const form=e.target,btn=form.querySelector('[type=submit]');btn.disabled=true;try{const old=get(form.dataset.id),file=$('#piece-file').files[0],cat=$('#piece-cat').value,name=$('#piece-name').value.trim();if(!name)throw Error('Enter a name');if(file&&file.size>25*1024*1024)throw Error('Artwork must be under 25 MB');const image=file?await fileData(file):old?.image;if(!isImage(image))throw Error('Choose a supported image file');const piece={id:old?.id||uid(),cat,name,tag:$('#piece-tag').value,image,placeholder:false};if(old)Object.assign(old,piece);else state.pieces.push(piece);state.selection[cat]=piece.id;category=cat;const ok=await persist();close();render();if(ok)toast('Artwork saved')}catch(err){toast(err.message||'Could not upload artwork');btn.disabled=false}}});
(async()=>{try{db=await openDB();const saved=await read();if(saved&&validate(saved)){state=saved;if(mergeCatalog(state))await persist()}else{mergeCatalog(state);await persist()}}catch{storageOK=false;mergeCatalog(state);toast('Local storage is unavailable. Use backup to keep your work.')}render();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});})();
