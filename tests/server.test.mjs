import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import { once } from 'node:events';

test('gallery loads and extraction validates requests before calling OpenAI', async () => {
  const dir=await mkdtemp(join(tmpdir(),'shelf-'));
  const file=join(dir,'library.json');
  const child = spawn(process.execPath, ['server.mjs'], {
    env: { ...process.env, PORT: '0', SHELF_FILE:file, OPENAI_API_KEY: '' }, stdio: ['ignore','pipe','inherit']
  });
  try {
    const [line] = await once(child.stdout, 'data', { signal: AbortSignal.timeout(5000) });
    const origin = line.toString().trim();
    const page = await fetch(origin);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /Generate from source/);
    const snapshot={revision:0,systems:[{name:'Desk',description:'A kit',accent:'#112233',document:'</script>'}],saved:[0]};
    const save=()=>fetch(origin+'/library',{method:'POST',headers:{origin},body:JSON.stringify(snapshot)});
    assert.equal((await save()).status,200);
    assert.equal((await save()).status,409);
    assert.deepEqual(JSON.parse(await readFile(file,'utf8')),{...snapshot,revision:1});
    const html=await (await fetch(origin)).text();
    const embedded=html.match(/id="libraryData">(.+?)<\/script>/)[1];
    assert.deepEqual(JSON.parse(embedded).systems,snapshot.systems);
    async function extract(body, requestOrigin = origin) {
      return fetch(origin + '/extract', { method:'POST', headers:{origin:requestOrigin,'content-type':'application/json'}, body:JSON.stringify(body) });
    }
    assert.equal((await extract({markdown:'A kit'})).status,400);
    assert.equal((await extract({markdown:'A kit',url:'https://example.com',key:'unused'})).status,400);
    assert.equal((await extract({},'https://example.com')).status,403);
  } finally { child.kill(); await rm(dir,{recursive:true,force:true}); }
});
