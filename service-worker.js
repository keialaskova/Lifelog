/* LifeLog service worker: independent app cache, offline media precache, and byte-range video support. */
const CACHE_PREFIX = "lifelog-";
const CACHE_NAME = "lifelog-media-v6";
const CORE = ["./", "./index.html", "./supabase-auth.js", "./supabase-auth.css", "./shared-money-sync.js", "./manifest.webmanifest", "./icon-64.png", "./favicon-32.png", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png", "./icon.svg"];
const MEDIA_AND_IMAGE_ASSETS = [
  "./assets/.gitkeep",
  "./assets/bubu-dudu/. gitkeep",
  "./assets/bubu-dudu/stickers/01_sleep_rest_white.png",
  "./assets/bubu-dudu/stickers/02_sleep_rest_brown.png",
  "./assets/bubu-dudu/stickers/03_sleep_rest_both.png",
  "./assets/bubu-dudu/stickers/04_wake_up_white.png",
  "./assets/bubu-dudu/stickers/05_wake_up_brown.png",
  "./assets/bubu-dudu/stickers/06_wake_up_both.png",
  "./assets/bubu-dudu/stickers/07_meal_eat_white.png",
  "./assets/bubu-dudu/stickers/08_meal_eat_brown.png",
  "./assets/bubu-dudu/stickers/09_meal_eat_both.png",
  "./assets/bubu-dudu/stickers/10_travel_ride_white.png",
  "./assets/bubu-dudu/stickers/11_travel_ride_brown.png",
  "./assets/bubu-dudu/stickers/12_travel_ride_both.png",
  "./assets/bubu-dudu/stickers/13_cash_in_white.png",
  "./assets/bubu-dudu/stickers/14_cash_in_brown.png",
  "./assets/bubu-dudu/stickers/15_cash_in_both.png",
  "./assets/bubu-dudu/stickers/16_cash_out_white.png",
  "./assets/bubu-dudu/stickers/17_cash_out_brown.png",
  "./assets/bubu-dudu/stickers/18_cash_out_both.png",
  "./assets/bubu-dudu/stickers/19_expense_white.png",
  "./assets/bubu-dudu/stickers/20_expense_brown.png",
  "./assets/bubu-dudu/stickers/21_expense_both.png",
  "./assets/bubu-dudu/stickers/22_income_white.png",
  "./assets/bubu-dudu/stickers/23_income_brown.png",
  "./assets/bubu-dudu/stickers/24_income_both.png",
  "./assets/bubu-dudu/stickers/25_task_todo_white.png",
  "./assets/bubu-dudu/stickers/26_task_todo_brown.png",
  "./assets/bubu-dudu/stickers/27_task_todo_both.png",
  "./assets/bubu-dudu/stickers/28_work_job_white.png",
  "./assets/bubu-dudu/stickers/29_work_job_brown.png",
  "./assets/bubu-dudu/stickers/30_work_job_both.png",
  "./assets/bubu-dudu/stickers/31_study_white.png",
  "./assets/bubu-dudu/stickers/32_study_brown.png",
  "./assets/bubu-dudu/stickers/33_study_both.png",
  "./assets/bubu-dudu/stickers/34_exercise_white.png",
  "./assets/bubu-dudu/stickers/35_exercise_brown.png",
  "./assets/bubu-dudu/stickers/36_exercise_both.png",
  "./assets/bubu-dudu/stickers/37_shopping_white.png",
  "./assets/bubu-dudu/stickers/38_shopping_brown.png",
  "./assets/bubu-dudu/stickers/39_shopping_both.png",
  "./assets/bubu-dudu/stickers/40_health_meds_white.png",
  "./assets/bubu-dudu/stickers/41_health_meds_brown.png",
  "./assets/bubu-dudu/stickers/42_health_meds_both.png",
  "./assets/bubu-dudu/stickers/43_leisure_white.png",
  "./assets/bubu-dudu/stickers/44_leisure_brown.png",
  "./assets/bubu-dudu/stickers/45_leisure_both.png",
  "./assets/bubu-dudu/stickers/46_note_journal_white.png",
  "./assets/bubu-dudu/stickers/47_note_journal_brown.png",
  "./assets/bubu-dudu/stickers/48_note_journal_both.png",
  "./assets/bubu-dudu/stickers/49_goal_plan_white.png",
  "./assets/bubu-dudu/stickers/50_goal_plan_brown.png",
  "./assets/bubu-dudu/stickers/51_goal_plan_both.png",
  "./assets/bubu-dudu/stickers/52_daily_log_white.png",
  "./assets/bubu-dudu/stickers/53_daily_log_brown.png",
  "./assets/bubu-dudu/stickers/54_daily_log_both.png",
  "./assets/bubu-dudu/stickers/gitkeep",
  "./assets/bubu-empty.mp4",
  "./assets/bubu-home-poster.jpg",
  "./assets/bubu-home.mp4",
  "./assets/bubu-loading.mp4"
];

async function putFullResponse(cache, url) {
  try {
    const response = await fetch(url, { cache: "reload" });
    if (response && response.ok && response.status === 200) {
      await cache.put(url, response.clone());
    }
  } catch (error) {
    // Non-fatal: the app can still install; online requests will retry later.
  }
}

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(CORE);
    await Promise.all(MEDIA_AND_IMAGE_ASSETS.map(url => putFullResponse(cache, url)));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    // CacheStorage is shared across GitHub Pages projects on the same origin.
    // Delete only older versions of THIS app, never the sibling app's cache.
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function cachedVideoResponse(cache, request, cached) {
  const range = request.headers.get("range");
  if (!range) return cached;
  const match = /^bytes=(\d*)-(\d*)$/i.exec(range.trim());
  if (!match) return new Response(null, { status: 416, headers: { "Accept-Ranges": "bytes" } });
  const bytes = await cached.arrayBuffer();
  const total = bytes.byteLength;
  let start = match[1] ? Number(match[1]) : null;
  let end = match[2] ? Number(match[2]) : null;
  if (start === null) {
    const suffixLength = end || 0;
    if (!suffixLength) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${total}` } });
    start = Math.max(0, total - suffixLength);
    end = total - 1;
  } else {
    if (end === null || end >= total) end = total - 1;
  }
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= total || end < start) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${total}` } });
  }
  const headers = new Headers(cached.headers);
  headers.set("Accept-Ranges", "bytes");
  headers.set("Content-Range", `bytes ${start}-${end}/${total}`);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(bytes.slice(start, end + 1), { status: 206, statusText: "Partial Content", headers });
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          const pageUrl = new URL("./index.html", self.registration.scope).href;
          await cache.put(pageUrl, response.clone());
        }
        return response;
      } catch (error) {
        const pageUrl = new URL("./index.html", self.registration.scope).href;
        return (await cache.match(pageUrl)) || (await cache.match(new URL("./", self.registration.scope).href)) || Response.error();
      }
    })());
    return;
  }

  const assetRoot = new URL("./assets/", self.registration.scope).pathname;
  const isAsset = url.pathname.startsWith(assetRoot);
  const isVideo = /\.(mp4|webm|ogv)$/i.test(url.pathname);
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Use a clean GET key so Range headers do not create partial cache entries.
    const key = new Request(url.href, { method: "GET" });
    const cached = await cache.match(key, { ignoreSearch: true });
    if (cached) return isVideo ? cachedVideoResponse(cache, request, cached) : cached;

    try {
      const response = await fetch(request);
      // Only full 200 responses are safe to store as reusable media files.
      if (response && response.ok && response.status === 200 && !request.headers.has("range")) {
        await cache.put(key, response.clone());
      }
      return response;
    } catch (error) {
      return Response.error();
    }
  })());
});
