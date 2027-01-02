importScripts('./clips.js?v=0.45.0');
const CACHE='manabitane-s04-v0450';const FILES=['./school-model.js?v=0.45.0','./school-play.js?v=0.45.0','./school-grade3.js?v=0.45.0','./school-grade6.js?v=0.45.0','./school-guide.js?v=0.45.0','./school.css?v=0.45.0','./grade4-log.js?v=0.45.0','./grade4-ice.js?v=0.45.0','./grade4.css?v=0.45.0','./grade4-model.js?v=0.45.0','./grade4.js?v=0.45.0','./grade4-air.js?v=0.45.0','./qrcode.js?v=0.45.0','./QR-LICENSE.txt','./class.css?v=0.45.0','./class-mode.js?v=0.45.0','./heat.css?v=0.45.0','./heat-model.js?v=0.45.0','./heat-log.js?v=0.45.0','./heat-play.js?v=0.45.0','./bench-log.js?v=0.45.0','./labs/kit.js?v=0.45.0',
'./labs/optics-common.js?v=0.45.0',
'./labs/piston-common.js?v=0.45.0',
'./labs/pulley.js?v=0.45.0',
'./labs/buoyancy.js?v=0.45.0',
'./labs/reflection.js?v=0.45.0',
'./labs/refraction.js?v=0.45.0',
'./labs/lens.js?v=0.45.0',
'./labs/rgb.js?v=0.45.0',
'./labs/dissolution.js?v=0.45.0',
'./labs/sound.js?v=0.45.0',
'./labs/conduction.js?v=0.45.0',
'./labs/filtration.js?v=0.45.0',
'./labs/recrystal.js?v=0.45.0',
'./labs/density.js?v=0.45.0',
'./labs/friction.js?v=0.45.0',
'./labs/echo.js?v=0.45.0',
'./labs/compression.js?v=0.45.0',
'./labs/gasexpand.js?v=0.45.0',
'./labs/condensation.js?v=0.45.0',
'./labs/cloud.js?v=0.45.0',
'./labs/convection.js?v=0.45.0',
'./labs/heatmix.js?v=0.45.0',
'./labs/melting.js?v=0.45.0',
'./labs/reactionheat.js?v=0.45.0',
'./labs/circuit.js?v=0.45.0',
'./labs/chemicalcell.js?v=0.45.0',
'./labs/ph.js?v=0.45.0',
'./labs/masschange.js?v=0.45.0',
'./bench.js?v=0.45.0','./spring-play.js?v=0.45.0','./weights.js?v=0.45.0','./lever-play.js?v=0.45.0','./pendulum-motion.js?v=0.45.0','./swing3d.js?v=0.45.0','./THREE-LICENSE.txt','./swing.js?v=0.45.0','./swing.css?v=0.45.0','./','./index.html','./style.css?v=0.45.0','./ux.css?v=0.45.0','./ux.js?v=0.45.0','./reading.js?v=0.45.0','./step-media.js?v=0.45.0','./presentation.js?v=0.45.0','./lesson-flow.js?v=0.45.0','./lesson-kit.js?v=0.45.0','./lesson-kit-ui.js?v=0.45.0','./assets/steps/dissolution-1.webp','./assets/steps/dissolution-2.webp','./assets/steps/lever-1.webp','./assets/steps/lever-2.webp','./assets/steps/lever-3.webp','./assets/steps/pendulum-1.webp','./assets/steps/pendulum-2.webp','./assets/steps/pendulum-3.webp','./clips.js?v=0.45.0','./assets/navigation/purposes.webp','./core.js?v=0.45.0','./app.js?v=0.45.0','./ion-core.js?v=0.45.0','./ion-ui.js?v=0.45.0','./atom-core.js?v=0.45.0','./atom-ui.js?v=0.45.0','./real-guide.js?v=0.45.0','./actual-core.js?v=0.45.0','./media.js?v=0.45.0','./graph-core.js?v=0.45.0','./graph-ui.js?v=0.45.0','./portal-core.js?v=0.45.0','./portal-ui.js?v=0.45.0','./scale-core.js?v=0.45.0','./scale-ui.js?v=0.45.0','./assets/cards/refraction.webp','./assets/cards/rgb.webp','./assets/cards/sound.webp','./assets/cards/heatmix.webp','./assets/cards/conduction.webp','./assets/cards/lever.webp','./assets/cards/pendulum.webp','./assets/cards/spring.webp','./assets/cards/buoyancy.webp','./assets/cards/friction.webp','./assets/cards/dissolution.webp','./assets/equipment/balance.webp','./assets/equipment/ruler.webp','./assets/equipment/stopwatch.webp','./assets/equipment/thermometer.webp','./assets/equipment/hygrometer.webp','./assets/equipment/forcegauge.webp','./assets/equipment/beaker.webp','./assets/equipment/cylinder.webp','./assets/equipment/dropper.webp','./assets/equipment/funnel.webp','./assets/equipment/stand.webp','./assets/equipment/leverkit.webp','./assets/equipment/mirror.webp','./assets/equipment/goggles.webp','./assets/equipment/protractor.webp','./assets/equipment/pulleykit.webp','./assets/equipment/lenskit.webp','./assets/equipment/phtest.webp','./assets/equipment/electric.webp','./assets/clips/pendulum.mp4','./assets/clips/pendulum.webp','./assets/clips/lever.mp4','./assets/clips/lever.webp','./assets/clips/dissolution.mp4','./assets/clips/dissolution.webp','./assets/clips/refraction.mp4','./assets/clips/refraction.webp','./assets/clips/sound.mp4','./assets/clips/sound.webp','./manifest.webmanifest','./icon-192.png','./icon-512.png'];self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(async c=>{
  const shell=FILES.filter(name=>name!=='./'&&name!=='./index.html');
  const page=await fetch('./?v=0.45.0',{cache:'reload'});
  if(!page.ok)throw Error('Page unavailable');
  const html=await page.clone().text();
  if(!shell.filter(name=>name.includes('?v=')).every(name=>html.includes(name)))throw Error('Mixed app versions');
  await c.addAll(shell);
  await c.put('./index.html',page.clone());
  await c.put('./',page);
}).then(()=>self.skipWaiting())));self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('manabitane-s04-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin||!new URL(e.request.url).pathname.startsWith(new URL(self.registration.scope).pathname))return;e.respondWith((async()=>{const hit=await caches.match(e.request);const range=e.request.headers.get('range'),url=new URL(e.request.url);const isClip=Object.values(LabClips.CLIPS).some(c=>url.pathname===new URL(c.src,self.registration.scope).pathname);if(hit&&range&&isClip){const b=await hit.arrayBuffer(),r=LabClips.byteRange(range,b.byteLength);if(!r)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+b.byteLength,'Accept-Ranges':'bytes'}});return new Response(b.slice(r.start,r.end+1),{status:206,headers:{'Content-Type':'video/mp4','Content-Range':'bytes '+r.start+'-'+r.end+'/'+b.byteLength,'Content-Length':String(r.length),'Accept-Ranges':'bytes'}})}if(hit)return hit;try{return await fetch(e.request)}catch{return e.request.mode==='navigate'?caches.match('./index.html'):Response.error()}})())});
