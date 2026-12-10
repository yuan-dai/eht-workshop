'use strict';
const SCOPE=self.registration.scope;
const PREFIX='eht-workshop:'+SCOPE+':';
const CACHE=PREFIX+'release-5.12';
const ASSETS=['./','index.html','app.js','calibration.js','triage.js','workflows.js','ui.css','engine.js','speed.js','requirements.js','phases.js','seed.js','worker.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const url=p=>new URL(p,SCOPE).href;
self.addEventListener('install',ev=>ev.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(ASSETS.map(p=>new Request(url(p),{cache:'reload'})));await self.skipWaiting();})()));
self.addEventListener('activate',ev=>ev.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',ev=>{const req=ev.request;if(req.method!=='GET'||!req.url.startsWith(SCOPE))return;const path=new URL(req.url).pathname;const asset=ASSETS.find(p=>new URL(url(p)).pathname===path);if(!asset&&req.mode!=='navigate')return;ev.respondWith((async()=>{const c=await caches.open(CACHE);if(req.mode==='navigate'){const cached=await c.match(url('index.html'));return cached||fetch(req)}const cached=await c.match(url(asset));return cached||fetch(req)})())});
