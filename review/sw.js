// Sogang Review, offline copy (26 Dec 2026). Scope: this folder only (/sogang-podcasts/review/).
// Page, data and icons: network first (so new data shows when online), the saved copy when offline.
// Audio: from the saved copy (the page saves it, Level 5 first), the network otherwise.
// Widget word lists (*.txt) are left alone.
const SHELL='srv-shell-1',AUDIO='srv-audio';
const FILES=['./','index.html','review_data.json','quiz_say.json','quiz_grammar.json','offline.json','manifest.json','apple-touch-icon.png','icon-512.png','favicon.png'];
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(SHELL);
  await Promise.all(FILES.map(f=>fetch(f,{cache:'reload'}).then(r=>{if(r.ok)return c.put(f,r)}).catch(()=>{})));
  await self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('srv-shell-')&&k!==SHELL)await caches.delete(k);await self.clients.claim()})())});
const SCOPE=new URL(self.registration.scope);
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!=='GET')return;
  const u=new URL(q.url);if(u.origin!==SCOPE.origin||!u.pathname.startsWith(SCOPE.pathname))return;
  const rel=u.pathname.slice(SCOPE.pathname.length);
  if(/\.txt$/.test(rel))return;
  if(rel.startsWith('audio/')){
    e.respondWith((async()=>{const c=await caches.open(AUDIO);const hit=await c.match(q,{ignoreSearch:true});if(hit)return hit;return fetch(q)})());return}
  const key=(rel===''?'./':rel);
  e.respondWith((async()=>{
    const c=await caches.open(SHELL);
    try{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),6000);
      const r=await fetch(q.url,{cache:'no-store',signal:ctl.signal});clearTimeout(t);
      if(r.ok&&FILES.includes(key))c.put(key,r.clone()).catch(()=>{});return r}
    catch(x){const hit=await c.match(key,{ignoreSearch:true})||(q.mode==='navigate'?await c.match('./'):null);if(hit)return hit;throw x}
  })());
});
