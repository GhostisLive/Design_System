const el=id=>document.getElementById(id);
const diskLibrary=JSON.parse(el('libraryData').textContent);
let revision=diskLibrary?.revision??0;
let pendingSave=Promise.resolve();
function saveLibrary(){
 const status=el('storageStatus');
 status.textContent='Saving library…';
 const snapshot=structuredClone({systems,saved:[...saved]});
 pendingSave=pendingSave.then(async()=>{
  const response=await fetch('/library',{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({...snapshot,revision})});
  if(!response.ok)throw new Error(await response.json());
  revision=await response.json();
 });
 const current=pendingSave;
 current.then(()=>{if(current===pendingSave)status.textContent=''}).catch(error=>{
  status.textContent='Library not saved to disk. '+error.message+'. Export your changes before reloading.';
  if(current===pendingSave)pendingSave=Promise.resolve();
 });
}
let systems = diskLibrary?.systems ?? (JSON.parse(localStorage.getItem('patternShelf.v1') || '[]') || []);
if (!diskLibrary && !localStorage.getItem('patternShelf.samplesRemoved')) {
  const extraSystems = [
  ['Ledger', 'Financial dashboards with compact tables and precise figures.', '#3456ad'],
  ['Petal Press', 'Magazine layouts for essays, interviews, and photo stories.', '#ac3867'],
  ['Night Shift', 'Monitoring tools with high contrast controls and clear status indicators.', '#7055a6'],
  ['Coastline', 'Travel itineraries with airy layouts and ocean colors.', '#147c86']
];

  const originals = [{name:'Agentic Studio',description:'Quiet workspaces for focused teams. Use clear type, generous spacing, and a single accent for primary actions.',accent:'#cf622e'},{name:'Field Notes',description:'An editorial system for field guides and research journals.',accent:'#698751'}, ...extraSystems.map(([name,description,accent])=>({name,description,accent}))];
  const favorites = new Set(JSON.parse(localStorage.getItem('museum.saved') || '[]'));
  const kept = [];
  const remapped = [];
  systems.forEach((system, oldIndex) => {
    const sample = Object.keys(system).length === 3 && originals.some(item =>
      item.name === system.name && item.accent === system.accent && item.description === system.description
    );
    if (sample) return;
    if (favorites.has(oldIndex)) remapped.push(kept.length);
    kept.push(system);
  });
  if (kept.length !== systems.length) {
    localStorage.setItem('patternShelf.v1', JSON.stringify(kept));
    localStorage.setItem('museum.saved', JSON.stringify(remapped));
    systems = kept;
  }
  localStorage.setItem('patternShelf.samplesRemoved','1');
}
let index=0,dark=true,adding=false;
function tokens(){let a=systems[index].accent;let rgb=a.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return {accent:a,on:rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722>.179?'#111111':'#ffffff',surface:dark?'#192523':'#eff3ef',ink:dark?'#f4f6ef':'#192523'}}
function render(){let s=systems[index],t=tokens();el('library').replaceChildren(...systems.map((x,i)=>new Option(x.name,i,false,i===index)));el('title').textContent=el('mark').textContent=s.name;el('identity').textContent=s.description;el('kit').querySelector('.specimen')?.remove();el('kit').prepend(specimen(s,index));details.classList.toggle('customKit',Boolean(s.document));el('sample').textContent=s.name+' workspace';el('palette').replaceChildren();for(let [key,value] of Object.entries(t)){el('kit').style.setProperty('--'+key,value);let box=document.createElement('div'),sw=document.createElement('div');sw.className='swatch';sw.style.background=value;box.append(sw,key+' · '+value);el('palette').append(box)}el('theme').textContent=dark?'Switch to light':'Switch to dark';el('status').textContent=''}
el('library').onchange=e=>{index=Number(e.target.value);render()};el('theme').onclick=()=>{dark=!dark;render()};function openEditor(isNew){adding=isNew;let s=isNew?{name:'',description:'',accent:'#426a59'}:systems[index];el('nameField').value=s.name;el('description').value=s.description;el('color').value=s.accent;el('editor').showModal()}el('create').onclick=()=>openEditor(true);el('edit').onclick=()=>openEditor(false);el('cancel').onclick=()=>el('editor').close();el('fields').onsubmit=e=>{e.preventDefault();let s={name:el('nameField').value.trim(),description:el('description').value.trim(),accent:el('color').value};if(!s.name||!s.description)return;if(adding)index=systems.length;s.layout=adding ? index % layouts.length : layoutIndex(systems[index],index);if(!adding)s={...systems[index],...s};else s.source="Created";systems[index]=s;saveLibrary();el('editor').close();render()};el('demo').onsubmit=e=>{e.preventDefault();el('status').textContent='Preview project: '+e.target.elements[0].value};
function download(name,body,type){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
el('guide').onclick=()=>{let s=systems[index];download('DESIGN.md',['# '+s.name,s.description,'## Theme',...Object.entries(tokens()).map(([k,v])=>'- '+k+': '+v),'## Typography and layout','Georgia headings, system UI body, monospace code. Use 8 px spacing increments and 12 px panel corners.'].join('\n\n'),'text/markdown')};
el('exportKit').onclick=()=>{if(systems[index].document){download('starter.html',systems[index].document,'text/html');return;}let section=el('kit').cloneNode(true);section.querySelector('#status').remove();let form=section.querySelector('form');form.onsubmit=null;form.setAttribute('onsubmit',"event.preventDefault();this.nextElementSibling.textContent='Project: '+this.elements[0].value");form.after(document.createElement('output'));download('starter.html','<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Project starter</title><style>'+Array.from(document.styleSheets).flatMap(sheet=>{try{return Array.from(sheet.cssRules,r=>r.cssText)}catch{return []}}).join('')+':root{'+Object.entries(tokens()).map(([k,v])=>'--'+k+':'+v).join(';')+'}</style><main>'+section.outerHTML+'</main>','text/html')};
const layouts = [
 ['Agentic Studio','Workflow','#fff2e4','<b>Run history</b><h3>Release checklist</h3><div class="steps"><span>✓ Brief received</span><span>✓ Assets prepared</span><span>◉ Review draft</span></div>'],
 ['Field Notes','Journal','#eaf0df','<i>Field journal / Spring</i><h3>Under the canopy</h3><hr><p>Observations from the woodland floor.</p><em>Quercus robur · Entry 08</em>'],
 ['Ledger','Finance','#e7efff','<b>Account overview</b><h3>$48,260</h3><div class="bars">'+[24,39,31,52,43,66,54,78].map(h=>'<i style="height:'+h+'%"></i>').join('')+'</div><small>Jan　 Feb　 Mar　 Apr</small>'],
 ['Petal Press','Magazine','#f6dce1',`
    <div class="press-nav"><strong>Petal Press</strong><span>Journal　 Archive　 About</span></div>
    <div class="press-cover">
      <div class="flower" aria-hidden="true">${Array.from({length:15},(_,i)=>'<i style="transform:rotate('+i*24+'deg)"></i>').join('')}</div>
      <div class="press-copy"><span>ISSUE 08　 /　 SPRING</span><h3>In full<br><em>bloom.</em></h3>
      <span>Essays on art &amp; everyday life</span></div>
    </div><div class="press-nav"><span>Read the issue ↗</span><span>01　 —　 04</span></div>`],
  ['Night Shift','Monitor','#eae4fa','<b>● &nbsp; LIVE TELEMETRY</b><h3>99.98% uptime</h3><pre>EDGE-01   24 ms   OK<br>EDGE-02   19 ms   OK<br>EDGE-03   21 ms   OK</pre>'],
 ['Coastline','Itinerary','#dbf3f0','<b>Saved itinerary</b><h3>Amalfi coast</h3><div class="route">● ───── ◉ ───── ●</div><p>Positano　›　Amalfi　›　Ravello</p><em>3 stops · 2 days</em>']
];
function layoutIndex(system,i){
  const named = layouts.findIndex(item => item[0] === system.name);
  return system.layout ?? (named >= 0 ? named : i % layouts.length);
}
function specimen(system,i){ if(system.document) return importedPreview(system);
  const id = layoutIndex(system,i);
  const node = document.createElement('div');
  node.className = 'specimen layout'+id;
  node.style.setProperty('--brand',system.accent);
  node.style.setProperty('--paper',layouts[id][2]);
  node.innerHTML = layouts[id][3];
  return node;
}
