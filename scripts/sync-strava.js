// Copies photos from your recent public Strava runs into public/strava and
// writes src/other/running/photos.json, for the "things seen while running"
// page. Run it by hand (`npm run strava`) and commit what it writes: the site
// build only uses those files and never calls Strava.
//
// Needs STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET and STRAVA_REFRESH_TOKEN in
// .env (see scripts/strava-auth.js). Strava replaces the refresh token when
// it's used, so this saves the new one back to .env.
//
// Photos come from /activities/{id}/photos, which Strava's current API
// reference leaves out but which still works; if it changes, this is the
// place to look. Saved photos are resized, and sharp drops their metadata
// (GPS included) as it re-encodes them.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { readEnv, requireEnv, writeEnvValue } from './env.js';

const MAX_PHOTOS = 30;
const SPORT_TYPES = new Set(['Run', 'TrailRun']);
const MAX_ACTIVITY_PAGES = 5; // of 100 activities each, newest first
const REQUESTED_SIZE = 2048; // the largest size Strava is known to serve
const SAVED_SIZE = 1600; // longest edge, as saved
const JPEG_QUALITY = 80;

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const imgDir = path.join(root, 'public/strava');
const dataFile = path.join(root, 'src/other/running/photos.json');
const API = 'https://www.strava.com/api/v3';

const env = readEnv();
requireEnv(env, ['STRAVA_CLIENT_ID', 'STRAVA_CLIENT_SECRET', 'STRAVA_REFRESH_TOKEN'], 'Run npm run strava:auth first.');

async function getAccessToken() {
  const res = await fetch('https://www.strava.com/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: env.STRAVA_CLIENT_ID,
      client_secret: env.STRAVA_CLIENT_SECRET,
      grant_type: 'refresh_token',
      refresh_token: env.STRAVA_REFRESH_TOKEN,
    }),
  });
  if (!res.ok) {
    throw new Error(`Strava refused the refresh token (${res.status}); run npm run strava:auth again. ${await res.text()}`);
  }
  const { access_token, refresh_token } = await res.json();
  if (refresh_token && refresh_token !== env.STRAVA_REFRESH_TOKEN) {
    writeEnvValue('STRAVA_REFRESH_TOKEN', refresh_token);
  }
  return access_token;
}

async function api(token, pathname) {
  const res = await fetch(`${API}${pathname}`, { headers: { Authorization: `Bearer ${token}` } });
  if (res.status === 429) {
    throw new Error(`Strava's rate limit was hit (usage ${res.headers.get('x-ratelimit-usage')}); try again in 15 minutes.`);
  }
  if (!res.ok) throw new Error(`GET ${pathname} failed (${res.status}): ${await res.text()}`);
  return res.json();
}

// Only runs anyone can already see on Strava end up on the site.
const isPublicRun = a =>
  SPORT_TYPES.has(a.sport_type) && a.total_photo_count > 0 && !a.private && (a.visibility ?? 'everyone') === 'everyone';

function photoUrl(photo) {
  if (photo.video_url || photo.media_type === 2) return null; // videos
  const urls = photo.urls || {};
  const url = urls[REQUESTED_SIZE] || Object.values(urls).at(-1);
  // Photos still processing come back with a placeholder image.
  return url && !url.includes('placeholder') ? url : null;
}

const dateLabel = iso => new Date(iso).toLocaleDateString('en-US', {
  month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC', // start_date_local is local time marked as UTC
});

async function findPhotos(token) {
  const found = [];
  for (let page = 1; page <= MAX_ACTIVITY_PAGES && found.length < MAX_PHOTOS; page++) {
    const activities = await api(token, `/athlete/activities?per_page=100&page=${page}`);
    for (const activity of activities.filter(isPublicRun)) {
      const photos = await api(token, `/activities/${activity.id}/photos?size=${REQUESTED_SIZE}&photo_sources=true`);
      for (const photo of photos) {
        const url = photoUrl(photo);
        const id = String(photo.unique_id ?? photo.id ?? '').replace(/[^\w-]/g, '');
        if (!url || !id) continue;
        found.push({
          id,
          url,
          caption: (photo.caption || '').trim(),
          activity: activity.name,
          activityUrl: `https://www.strava.com/activities/${activity.id}`,
          dateLabel: dateLabel(activity.start_date_local),
        });
        if (found.length === MAX_PHOTOS) return found;
      }
    }
    if (activities.length < 100) break;
  }
  return found;
}

async function savePhoto(photo) {
  const file = path.join(imgDir, `${photo.id}.jpg`);
  if (!fs.existsSync(file)) {
    const res = await fetch(photo.url);
    if (!res.ok) throw new Error(`Downloading photo ${photo.id} failed (${res.status})`);
    await sharp(Buffer.from(await res.arrayBuffer()))
      .rotate() // apply the EXIF orientation before the metadata goes
      .resize({ width: SAVED_SIZE, height: SAVED_SIZE, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: JPEG_QUALITY, mozjpeg: true })
      .toFile(file);
  }
  const { width, height } = await sharp(file).metadata();
  const { url, ...rest } = photo;
  return { ...rest, img: `/strava/${photo.id}.jpg`, width, height };
}

const token = await getAccessToken();
const photos = await findPhotos(token);
fs.mkdirSync(imgDir, { recursive: true });
const saved = [];
for (const photo of photos) saved.push(await savePhoto(photo));

// Drop photos no longer among the newest.
const keep = new Set(saved.map(p => `${p.id}.jpg`));
const removed = fs.readdirSync(imgDir).filter(f => f.endsWith('.jpg') && !keep.has(f));
removed.forEach(f => fs.rmSync(path.join(imgDir, f)));

fs.writeFileSync(dataFile, JSON.stringify(saved, null, 2) + '\n');
console.log(`Saved ${saved.length} photos to public/strava (removed ${removed.length}); wrote src/other/running/photos.json`);
