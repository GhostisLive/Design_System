const themeButton=el('siteTheme');
function renderTheme(){
 const dark=document.documentElement.dataset.theme==='dark';
 themeButton.setAttribute('aria-pressed',String(dark));
 themeButton.textContent=dark?'☀':'☾';
 themeButton.title=dark?'Switch to light mode':'Switch to dark mode';
}
themeButton.onclick=()=>{
 const root=document.documentElement;
 root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
 localStorage.setItem('museum.theme',root.dataset.theme);
 renderTheme();
};
renderTheme();
const details=el('details'), shelf=el('shelf');
const saved=new Set(diskLibrary?.saved ?? JSON.parse(localStorage.getItem('museum.saved')||'[]'));
let mode='home',category='All systems';
const styles=['Minimal','Organic','Brutalist','Editorial','Industrial','Experimental'];
const number=i=>String(i+1).padStart(3,'0');
function styleOf(s,i){return s.category || (s.document?'Imported':styles[layoutIndex(s,i)])}
function colors(s,i){
 if(s.document)return [...new Set(s.document.match(/#[\da-f]{6}\b/gi)||[])].slice(0,6);
 return [s.accent,layouts[layoutIndex(s,i)][2],layoutIndex(s,i)===4?'#171725':'#202722'];
}
function strip(s,i){
 const bar=document.createElement('span');
 bar.className='strip';
 for(const color of colors(s,i)){
  const tile=document.createElement('i');
  tile.style.background=color;bar.append(tile);
 }
 return bar;
}
function updateSaveButton(button,i){
 button.textContent=saved.has(i)?'Saved':'Save';
 button.setAttribute('aria-pressed',String(saved.has(i)));
}
function toggleSave(i,button){
 if(saved.has(i))saved.delete(i);else saved.add(i);
 saveLibrary();
 el('saveDetail').textContent=saved.has(index)?'Remove from Shelf':'Save to Shelf';
 if(!button||mode==='shelf'||category==='Favorites')return filterCards();
 updateSaveButton(button,i);
 el('favNav').textContent='Favorites '+saved.size;
}
function filterCards(reveal=false){
 el('cards').classList.toggle('reveal',reveal);
 el('allNav').textContent='Collection '+systems.length;
 el('favNav').textContent='Favorites '+saved.size;
 for(const [id,page] of [['allNav','home'],['favNav','shelf'],['importsNav','imports']])el(id).setAttribute('aria-pressed',String(page===mode));
 const query=el('searchSystems').value.toLowerCase().trim();
 const ids=systems.map((s,i)=>i).filter(i=>{
  const s=systems[i], style=styleOf(s,i);
  const sample=s.source==='Museum sample';
  const imported=s.document && !sample;
  return (mode!=='shelf'||saved.has(i)) && (mode!=='imports'||imported) && (category==='All systems'||category==='Created'&&!s.document||category==='Samples'&&sample||category==='Imported systems'&&imported||category==='Favorites'&&saved.has(i)) && [s.name,s.description,style].join(' ').toLowerCase().includes(query);
 });
 if(el('sort').value==='Newest')ids.reverse();
 if(el('sort').value==='Name')ids.sort((a,b)=>systems[a].name.localeCompare(systems[b].name));
 el('total').textContent=ids.length+(ids.length===1?' system':' systems');
 el('empty').hidden=!!ids.length;
 el('empty').querySelector('button').textContent=systems.length?'Explore the collection':'Add a system';
 el('empty').querySelector('button').onclick=()=>browse(systems.length?'discover':'studio');
 el('emptyText').textContent=!systems.length?'Your collection is empty.':mode==='shelf'&&!saved.size?'Your shelf is waiting. Save a design system to start your collection.':'No matching exhibitions.';
 el('cards').replaceChildren(...ids.map(i=>{
  const s=systems[i],card=document.createElement('article');
  card.innerHTML='<button class="open"></button><div><div class="caption"><small></small><strong></strong><button class="save"></button></div><p></p><div class="caption"><button class="plain">View system ↗</button></div></div>';
  const open=card.querySelector('.open');
  open.append(specimen(s,i));open.setAttribute('aria-label','View '+s.name);
  open.onclick=card.querySelector('.plain').onclick=()=>showSystem(i);
  card.querySelector('small').textContent=number(i)+' / '+styleOf(s,i);
  card.querySelector('strong').textContent=s.name;
  card.querySelector('p').textContent=s.description;
  const save=card.querySelector('.save');
  updateSaveButton(save,i);
  save.setAttribute('aria-label','Favorite '+s.name);
  save.onclick=()=>toggleSave(i,save);
  card.querySelector('.plain').before(strip(s,i));
  card.onclick=event=>{if(!event.target.closest('button'))showSystem(i)};
  card.querySelector('small').textContent+=' / '+(s.source==='Museum sample'?'Sample':s.source?.startsWith('AI')?'AI':s.document?'Imported':s.source||'Created');
  return card;
 }));
}
function browse(next){
 mode=next;category='All systems';el('searchSystems').value='';
 document.querySelector('header').classList.remove('expanded');
 shelf.hidden=false;details.hidden=true;
 shelf.querySelector('.hero').hidden=mode!=='home';
 el('collection').hidden=mode==='studio';
 el('studio').hidden=!['home','studio'].includes(mode);
 el('studioTitle').textContent=mode==='studio'?'From inspiration to system.':'Create something worth keeping.';
 el('heading').textContent=({home:'The exhibits.',shelf:'Favorites.',imports:'My imports.'})[mode]||'Explore the collection.';
 el('filters').replaceChildren(...['All systems','Samples','Created','Imported systems','Favorites'].map(label=>{
  const control=document.createElement('button');control.textContent=label;
  control.setAttribute('aria-pressed',label===category);
  control.onclick=()=>{category=label;for(const b of el('filters').children)b.setAttribute('aria-pressed',b===control);filterCards(true)};
  return control;
 }));

 filterCards(true);window.scrollTo(0,0);
}
function showLibrary(){browse('home')}
function showSystem(i){
 index=i;render();exhibition();details.hidden=false;shelf.hidden=true;
 el('saveDetail').textContent=saved.has(i)?'Remove from Shelf':'Save to Shelf';
 for(const tile of el('palette').children){
   const hex=tile.textContent.match(/#[a-f0-9]{6}/i)?.[0];
   if(!hex)continue;
   tile.tabIndex=0;tile.title='Copy '+hex;
   tile.onclick=async()=>{await navigator.clipboard.writeText(hex);tile.title='Copied '+hex};
   tile.onkeydown=e=>{if(e.key==='Enter')tile.click()};
 }
 el('exhibitNo').textContent='Discover / Collection / Exhibition no. '+number(i)+' · '+(systems[i].source|| (systems[i].document?'Imported or generated':'Curated'));
 el('kit').style.width='100%';
 window.scrollTo(0,0);
}
function selectSource(type){
  const website=type==='url';
  el('mdSource').hidden=website;
  el('urlSource').hidden=!website;
  el('aiUrl').disabled=!website;
  el('mdTab').setAttribute('aria-pressed',String(!website));
  el('urlTab').setAttribute('aria-pressed',String(website));
}
function generateFrom(type){
  selectSource(type);
  el('aiOpen').click();
  el(type==='url'?'aiUrl':'paste').focus({preventScroll:true});
}
el('mdTab').onclick=()=>selectSource('md');
el('urlTab').onclick=()=>selectSource('url');
el('pickFile').onclick=()=>el('aiFile').click();
el('aiFile').onchange=async()=>{
  const file=el('aiFile').files[0];
  if(!file)return;
  el('aiFile').value='';
  if(file.size>120000){el('aiStatus').textContent='Choose a file under 120 KB.';return}
  try{el('paste').value=await file.text();el('aiStatus').textContent=file.name}
  catch{el('aiStatus').textContent='Could not read the file.'}
};
el('sampleGuide').onclick=()=>{el('paste').value='# Signal Desk\nDesign a transit departure board with blue #155DAA accents, bold destinations and tabular times.'};
el('clearGuide').onclick=()=>{el('paste').value='';el('aiStatus').textContent='';el('paste').focus()};
el('aiDialog').onclose=()=>{el('aiKey').value=''};
el('searchSystems').oninput=()=>filterCards();
el('sort').onchange=()=>filterCards(true);
el('view').onclick=()=>{el('view').textContent=el('cards').classList.toggle('list')?'Grid view':'Index view'};
el('saveDetail').onclick=()=>toggleSave(index);
el('expand').onclick=()=>{el('screenTitle').textContent=systems[index].name;el('screen').append(el('kit'));el('screen').showModal()};
el('screen').onclose=()=>{
 el('holder').append(el('kit'));
 el('screen').querySelector('select').selectedIndex=0;
 el('kit').style.width='100%';
};
