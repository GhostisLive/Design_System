function foundations(s,i){
 const css=s.document || '';
 const values=property=>[...new Set([...css.matchAll(new RegExp(property+'\\s*:\\s*([^;}<]+)','gi'))].map(m=>m[1].trim()))].slice(0,8);
 return {
   colors:colors(s,i),
   fonts:s.document?values('font-family'):[['Georgia','system-ui','monospace'][[1,0,1,0,2,1][layoutIndex(s,i)]]],
   weights:s.document?values('font-weight'):['400','650'],
   spacing:s.document?values('padding'):['20px'],
   radius:s.document?values('border-radius'):['0px'],
   widths:values('max-width'),shadows:values('box-shadow')
 };
}
function makeKit(s,i){
 if(s.document)return s.document;
 const css=Array.from(document.styleSheets).flatMap(sheet=>{
   try{return Array.from(sheet.cssRules,r=>r.cssText)}catch{return []}
 }).join('\n');
 return '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>'+css+'</style>'+specimen(s,i).outerHTML;
}
function exhibition(){
 const s=systems[index], info=foundations(s,index);
 const source=s.source || (s.document?'Legacy kit':'Curated sample');
 const guide=['# '+s.name,s.description,'Source — '+source,'## Visual foundations',JSON.stringify(info,null,2),'## Usage','Use the component HTML as the reference for layout, states and responsive rules. Empty arrays indicate unspecified values.',s.markdown||''].join('\n\n');
 const css=':root {\n'+info.colors.map((v,i)=>'  --color-'+(i+1)+': '+v+';').join('\n')+'\n}';
 const files={'DESIGN.md':guide,'tokens.json':JSON.stringify(info,null,2),'tokens.css':css,'components.html':makeKit(s,index)};
 files['README.md']='Open components.html in a browser. See DESIGN.md for source notes and tokens.json for detected values.';
 el('formats').replaceChildren();
 const zip=document.createElement('button');
 zip.textContent='Download complete ZIP';
 zip.onclick=()=>download('design-kit.zip',archive(files),'application/zip');
 el('formats').append(zip);
 for(const [name,body] of Object.entries(files)){
   const button=document.createElement('button');
   button.textContent=name;
   button.onclick=()=>download(name,body,'text/plain;charset=utf-8');
   el('formats').append(button);
 }
 el('guide').hidden=true;
 const overview=el('identityInfo');
 overview.replaceChildren();
 function line(tag,value){
   const node=document.createElement(tag);
   node.textContent=value;overview.append(node);return node;
 }
 line('small',source);
 line('h2','Typography');
 for(const font of info.fonts){
   const demo=line('p','Aa  '+font);
   demo.style.fontFamily=font;demo.className='typeSample';
 }
 line('p',info.fonts.length?'Weights · '+(info.weights.join(', ')||'Unspecified'):'Font family unspecified in source.');
 line('h2','Colour foundations');
 for(const color of info.colors){
   const tile=line('button',color);
   tile.style.borderTop='60px solid '+color;
   tile.onclick=async()=>{await navigator.clipboard.writeText(color);tile.textContent='Copied '+color};
 }
 line('h2','Layout');
 line('p','Padding · '+(info.spacing.join(', ')||'Unspecified')+' / Corners · '+(info.radius.join(', ')||'Unspecified'));
 const frame=document.createElement('iframe');
 frame.title=s.name+' components';frame.setAttribute('sandbox','');
 frame.srcdoc=s.document||files['components.html']+'<fieldset><legend>Controls</legend><label>Name<input></label><label><input type="checkbox"> Subscribe</label><select aria-label="View"><option>Overview</option><option>Details</option></select><button disabled>Disabled</button></fieldset>';
 el('componentLab').replaceChildren(frame);
 const panels={'Overview':overview,'Live Mockups':el('mockups'),'Components':el('componentLab'),'Design Tokens':el('technical'),'Source / Markdown':el('technical')};
 el('tabs').replaceChildren();
 for(const [label,panel] of Object.entries(panels)){
   const button=document.createElement('button');button.textContent=label;
   button.onclick=()=>{
     for(const item of Object.values(panels))item.hidden=item!==panel;
     for(const tab of el('tabs').children)tab.setAttribute('aria-pressed',String(tab===button));
     el('technical').firstElementChild.textContent=label==='Design Tokens'?files['tokens.json']:s.markdown||s.url||s.document||guide;
   };
   el('tabs').append(button);
 }
 el('tabs').firstChild.click();
 el('regenerate').hidden=!(s.url||s.markdown);
 el('regenerate').onclick=()=>{generateFrom(s.url?'url':'md');el('aiUrl').value=s.url||'';el('paste').value=s.markdown||''};
}
el('duplicate').onclick=()=>{
 const copy={...systems[index],name:systems[index].name+' copy'};
 const next=[...systems,copy];
 systems=next;saveLibrary();showSystem(next.length-1);
};
el('deleteSystem').onclick=()=>{
 if(!confirm('Delete '+systems[index].name+' from the local library?'))return;
 const next=systems.filter((_,i)=>i!==index);
 const favorites=[...saved].filter(i=>i!==index).map(i=>i>index?i-1:i);
 systems=next;saved.clear();favorites.forEach(i=>saved.add(i));saveLibrary();showLibrary();
};
el('mdSource').ondragover=e=>e.preventDefault();
el('mdSource').ondrop=async e=>{
 e.preventDefault();
 const file=e.dataTransfer.files[0];
 if(!file||!/[.](md|markdown)$/i.test(file.name)||file.size>120000){el('aiStatus').textContent='Drop a Markdown file under 120 KB.';return}
 el('paste').value=await file.text();
};
if(!diskLibrary && (saved.size || systems.some(s=>s.source!=='Museum sample')))saveLibrary();
showLibrary();
