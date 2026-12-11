import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';

test('gallery loads and extraction validates requests before calling OpenAI', async () => {
  const child = spawn(process.execPath, ['server.mjs'], {
    env: { ...process.env, PORT: '0', OPENAI_API_KEY: '' }, stdio: ['ignore','pipe','inherit']
  });
  try {
    const [line] = await once(child.stdout, 'data', { signal: AbortSignal.timeout(5000) });
    const origin = line.toString().trim();
    const page = await fetch(origin);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /Generate from source/);
    async function extract(body, requestOrigin = origin) {
      return fetch(origin + '/extract', { method:'POST', headers:{origin:requestOrigin,'content-type':'application/json'}, body:JSON.stringify(body) });
    }
    assert.equal((await extract({markdown:'A kit'})).status,400);
    assert.equal((await extract({markdown:'A kit',url:'https://example.com',key:'unused'})).status,400);
    assert.equal((await extract({},'https://example.com')).status,403);
  } finally { child.kill(); }
});
