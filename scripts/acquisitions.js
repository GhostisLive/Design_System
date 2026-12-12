function importedPreview(system) {
  const box = document.createElement('div');
  box.className = 'specimen imported';
  const frame = document.createElement('iframe');
  frame.title = system.name + ' component preview';
  frame.tabIndex = -1;
  frame.setAttribute('sandbox','');
  frame.srcdoc = system.document;
  box.append(frame);
  return box;
}
el('importForm').onsubmit = async event => {
  event.preventDefault();
  const message = el('importStatus');
  const files = [el('markup').files[0], ...el('styles').files];
  if (files.reduce((sum,file)=>sum+file.size,0)>1500000) {
    message.textContent='Choose a kit smaller than 1.5 MB.'; return;
  }
  el('importSubmit').disabled = true;
  try {
    const [markup,...styles] = await Promise.all(files.map(file=>file.text()));
    const doc = new DOMParser().parseFromString(markup,'text/html');
    doc.querySelectorAll('script,base,meta[http-equiv],iframe,object,embed,link').forEach(node=>node.remove());
    if (!doc.body.children.length && !doc.body.textContent.trim()) throw Error('Empty component file.');
    const policy = doc.createElement('meta');
    policy.httpEquiv='Content-Security-Policy';
    policy.content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; form-action 'none'; base-uri 'none'";
    doc.head.prepend(policy);
    for (const css of styles) {
      const style=doc.createElement('style');
      style.textContent=css.replace(/<\/style/gi,'< /style');
      doc.head.append(style);
    }
    const system={source:'Imported HTML and CSS',name:el('importName').value.trim() || files[0].name,description:'Imported HTML and CSS component kit',accent:'#536d65',document:'<!doctype html>'+doc.documentElement.outerHTML};
    const review=el('review');
    if(review.querySelector('iframe')?.srcdoc!==system.document){
      review.replaceChildren(importedPreview(system));
      el('importSubmit').textContent='Confirm import';
      return;
    }
    review.replaceChildren();
    el('importSubmit').textContent='Preview kit';
    const updated=[...systems,system];
    
    systems=updated;
    saved.add(systems.length-1);
    saveLibrary();
    el('importDialog').close();
    el('importForm').reset();
    showLibrary();
  } catch(error) {
    message.textContent=error.name==='QuotaExceededError'?'Browser storage is full. Try a smaller kit.':'Could not import this kit. Check that the HTML contains visible components.';
  } finally {el('importSubmit').disabled=false;}
};
el('importButton').onclick=()=>{el('importStatus').textContent='';el('importDialog').showModal()};
el('importCancel').onclick=()=>el('importDialog').close();

let draft;
function syncProvider(){
  const provider=el('provider').value;
  const local=provider==='Codex';
  el('apiKeyLabel').hidden=local;
  el('cliNote').hidden=!local;
  el('endpointLabel').hidden=provider!=='Custom';
  el('endpoint').disabled=provider!=='Custom';
  el('aiKey').value='';
  el('modelId').value='';
  el('modelId').placeholder=local?'Optional · CLI default':provider==='Groq'?'Server default or openai/gpt-oss-20b':'Enter model ID';
}
el('provider').onchange=syncProvider;
syncProvider();
el('aiOpen').onclick=()=>{if(location.protocol==='file:'){location.href='http://127.0.0.1:4378/';return}el('aiDialog').showModal()};
el('aiClose').onclick=()=>el('aiDialog').close();
el('aiForm').onsubmit=async event=>{
  event.preventDefault();
  const file=el('aiFile').files[0], url=el('aiUrl').disabled?'':el('aiUrl').value.trim(), status=el('aiStatus');
  el('aiSave').hidden=true; el('aiPreview').replaceChildren(); draft=null;
  el('draftLabel').hidden=true; const pasted=el('mdSource').hidden?'':el('paste').value.trim(); if([file,pasted,url].filter(Boolean).length!==1 || new Blob([pasted]).size>120000){status.textContent='Choose one website or one Markdown file under 120 KB.';return}
  el('generate').disabled=true; status.textContent=el('provider').value==='Codex'?'Generating with Codex CLI…':'Extracting design…';
  try {
    const response=await fetch('/extract',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url,markdown:file?await file.text():pasted,provider:el('provider').value,model:el('modelId').value,endpoint:el('endpoint').value,key:el('aiKey').value})});
    const kit=await response.json(); if(!response.ok)throw Error(String(kit));
    const doc=new DOMParser().parseFromString(kit.html,'text/html');
    doc.querySelectorAll('script,link,iframe,object,embed,base,meta,foreignObject,animate,animateTransform,set,math').forEach(n=>n.remove());
    for(const form of doc.querySelectorAll('form'))form.removeAttribute('action');
    for(const node of doc.querySelectorAll('*'))for(const attr of [...node.attributes])if(!['class','id','style','lang','role','aria-label','disabled','placeholder','type','checked','selected','value','rows','cols','for','name','viewBox','width','height','d','fill','stroke','stroke-width','stroke-linecap','stroke-linejoin','transform','cx','cy','r','x','y','points','x1','x2','y1','y2'].includes(attr.name))node.removeAttribute(attr.name);
    for(const css of kit.referenceCss || []){
      const sheet=doc.createElement('style');
      sheet.textContent=css.replace(/<\/style/gi,'< /style');
      doc.head.append(sheet);
    }
    if(!doc.body.textContent.trim())throw Error('The model returned an empty layout. Try generating again.');
    const policy=doc.createElement('meta');policy.httpEquiv='Content-Security-Policy';policy.content="default-src 'none'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'";doc.head.prepend(policy);
    draft={markdown:pasted,url,source:url?'AI inferred from '+url:'AI inferred from Markdown',name:String(kit.name),description:String(kit.description || ''),accent:/^#[0-9a-f]{6}$/i.test(kit.accent)?kit.accent:'#536d65',document:'<!doctype html>'+doc.documentElement.outerHTML};
    el('draftLabel').hidden=false;el('draftTitle').value=draft.name;el('aiPreview').append(importedPreview(draft));el('draftLabel').scrollIntoView({block:'nearest'});status.textContent=draft.name;el('aiSave').hidden=false;
  }catch(error){status.textContent=error.message}finally{el('generate').disabled=false;el('aiKey').value=''}
};
el('aiSave').onclick=()=>{if(!draft)return;draft.name=el('draftTitle').value.trim()||draft.name;try{const updated=[...systems,draft];systems=updated;
    saved.add(systems.length-1);
    saveLibrary();draft=null;el('aiSave').hidden=true;el('aiPreview').replaceChildren();el('aiForm').reset();syncProvider();el('aiStatus').textContent='';el('aiDialog').close();showSystem(systems.length-1)}catch{el('aiStatus').textContent='Browser storage is full.'}};


const saveSystem = el('fields').onsubmit;
el('fields').onsubmit = event => {
  saveSystem(event);
  if (!el('editor').open) showSystem(index);
};
