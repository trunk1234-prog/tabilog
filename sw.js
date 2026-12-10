/* 旅ログ ── 電波が無くても開けるようにする係 */
const CACHE = "keikencho-v131";
const FILES = ["./","./index.html","./sanpai.html","./sora.html","./tetsu.html","./michi.html","./fune.html","./keiken.html","./app.css?v=131","./app.js?v=131","./manifest.webmanifest","./manifest-sanpai.webmanifest","./manifest-sora.webmanifest","./manifest-tetsu.webmanifest","./manifest-michi.webmanifest","./manifest-fune.webmanifest","./manifest-keiken.webmanifest","./icon-192.png","./icon-512.png","./apple-touch-icon.png","./apple-touch-icon-sanpai.png","./apple-touch-icon-sora.png","./apple-touch-icon-tetsu.png","./apple-touch-icon-michi.png","./apple-touch-icon-fune.png","./apple-touch-icon-keiken.png","./icon-sanpai-192.png","./icon-sora-192.png","./icon-tetsu-192.png","./icon-michi-192.png","./icon-fune-192.png","./icon-keiken-192.png"];

self.addEventListener("install", e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate", e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(
    ks.filter(k=>k!==CACHE).map(k=>caches.delete(k))
  )).then(()=>self.clients.claim()));
});
self.addEventListener("fetch", e=>{
  if(e.request.method!=="GET") return;
  e.respondWith(
    fetch(e.request).then(res=>{
      const copy=res.clone();
      caches.open(CACHE).then(c=>c.put(e.request,copy)).catch(()=>{});
      return res;
    }).catch(()=> caches.match(e.request).then(r=> r || caches.match("./index.html")))
  );
});
