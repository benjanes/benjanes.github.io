// Copies pictures from an Instagram data export (JSON or HTML) into public/instagram and
// writes src/other/seated/photos.json, for the "pictures made while seated"
// page. Run it with the export's zip or unzipped folder:
//
//   npm run instagram -- ~/Downloads/instagram-b__janes-2026-12-04.zip
//
// and commit what it writes. To get an export: Instagram, Accounts Center,
// Your information and permissions, Download your information; choose this
// account, "Some of your information", Posts only, format JSON, high media
// quality. It arrives by email.
//
// Takes the first picture of each post, skipping posts that are only
// videos, newest first. Saved pictures are resized, and sharp drops their
// metadata (GPS included) as it re-encodes them. Exports don't name posts'
// URLs, so each picture links to the profile.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const PROFILE_URL = 'https://www.instagram.com/b__janes/';
const MAX_PICTURES = 30;
const SAVED_SIZE = 1600; // longest edge, as saved
const JPEG_QUALITY = 80;
const PICTURE = /\.(jpe?g|png|webp|heic)$/i;

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const imgDir = path.join(root, 'public/instagram');
const dataFile = path.join(root, 'src/other/seated/photos.json');

const source = process.argv[2];
if (!source || !fs.existsSync(source)) {
  console.error('Usage: npm run instagram -- <export .zip or folder>');
  process.exit(1);
}

let exportDir = source;
let tmpDir = null;
if (fs.statSync(source).isFile()) {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'instagram-export-'));
  execFileSync('unzip', ['-q', source, '-d', tmpDir]);
  exportDir = tmpDir;
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

// Instagram writes text as UTF-8 bytes read back as Latin-1 ("donâ\u0080\u0099t").
function fixText(text = '') {
  if (![...text].every(ch => ch.charCodeAt(0) < 256)) return text;
  const fixed = Buffer.from(text, 'latin1').toString('utf8');
  return fixed.includes('�') ? text : fixed;
}

// Each reader gives posts as { caption, taken (seconds), uris: [media, in order] }.

// JSON: a post is { media: [...], title, creation_timestamp }, or, in some
// exports, a single media item on its own.
function readJsonPosts(file) {
  const json = JSON.parse(fs.readFileSync(file, 'utf8'));
  const list = Array.isArray(json) ? json : Object.values(json).find(Array.isArray) ?? [];
  return list.map(post => {
    const media = Array.isArray(post.media) ? post.media : [post];
    return {
      caption: fixText(post.title || media[0]?.title || ''),
      taken: post.creation_timestamp ?? media[0]?.creation_timestamp ?? 0,
      uris: media.map(m => m.uri || ''),
    };
  });
}

// HTML: posts follow one another, each its caption (an h2, if it has one),
// its pictures and videos, then the date it was posted, like
// "Sep 05, 2025 10:38 pm". So each date closes a post.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const POSTED = /([A-Z][a-z]{2}) (\d{1,2}), (\d{4}) (\d{1,2}):(\d{2}) ([ap]m)<\/div>/g;

const decodeHtml = text => text
  .replace(/<br\s*\/?>/gi, '\n')
  .replace(/<[^>]+>/g, '')
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&amp;/g, '&');

function readHtmlPosts(file) {
  const html = fs.readFileSync(file, 'utf8');
  const posts = [];
  let from = 0;
  for (const m of html.matchAll(POSTED)) {
    const block = html.slice(from, m.index);
    from = m.index + m[0].length;
    const [, mon, day, year, hour, minute, ampm] = m;
    const h = (+hour % 12) + (ampm === 'pm' ? 12 : 0);
    const taken = new Date(+year, MONTHS.indexOf(mon), +day, h, +minute).getTime() / 1000;
    // Only the post's own media: the page's header has an Instagram logo.
    const uris = [...block.matchAll(/<(?:img|video)\b[^>]*\bsrc="([^"]+)"/g)]
      .map(x => x[1])
      .filter(u => /(^|\/)media\//.test(u));
    if (!uris.length) continue;
    const caption = block.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/);
    posts.push({ caption: caption ? decodeHtml(caption[1]) : '', taken, uris });
  }
  return posts;
}

const readPosts = files => files.flatMap(f => (f.endsWith('.json') ? readJsonPosts(f) : readHtmlPosts(f)));

// The export may sit one folder down in the zip, and media paths are
// relative to its top; fall back to finding the file by name.
function resolveMedia(uri, allFiles) {
  for (const base of [exportDir, ...fs.readdirSync(exportDir).map(d => path.join(exportDir, d))]) {
    const candidate = path.join(base, uri);
    if (fs.existsSync(candidate)) return candidate;
  }
  return allFiles.find(f => path.basename(f) === path.basename(uri)) ?? null;
}

const dateLabel = seconds => new Date(seconds * 1000).toLocaleDateString('en-US', {
  month: 'short', day: 'numeric', year: 'numeric',
});

try {
  const allFiles = walk(exportDir);
  // posts_1.json in a JSON export, posts_1.html in an HTML one. (An HTML
  // export's posts.html lists media one by one, drafts and all; skip it.)
  const postFiles = allFiles.filter(f =>
    /^posts_\d+\.(json|html)$/.test(path.basename(f)) && !/archived|deleted/i.test(f));
  if (!postFiles.length) {
    throw new Error('No posts_N.json or posts_N.html in that export. Were Posts included?');
  }

  const pictures = [];
  let videoOnly = 0;
  for (const post of readPosts(postFiles)) {
    const uri = post.uris.find(u => PICTURE.test(u));
    if (!uri) {
      videoOnly++;
      continue;
    }
    const file = resolveMedia(uri, allFiles);
    if (!file) {
      console.warn(`Skipping a post: ${uri} isn't in the export`);
      continue;
    }
    pictures.push({
      id: path.basename(uri).replace(/\.[^.]+$/, '').replace(/[^\w-]/g, ''),
      file,
      taken: post.taken,
      caption: post.caption.trim(),
    });
  }
  pictures.sort((a, b) => b.taken - a.taken);

  fs.mkdirSync(imgDir, { recursive: true });
  const saved = [];
  for (const picture of pictures) {
    if (saved.length === MAX_PICTURES) break;
    const out = path.join(imgDir, `${picture.id}.jpg`);
    try {
      if (!fs.existsSync(out)) {
        await sharp(picture.file)
          .rotate() // apply the EXIF orientation before the metadata goes
          .resize({ width: SAVED_SIZE, height: SAVED_SIZE, fit: 'inside', withoutEnlargement: true })
          .jpeg({ quality: JPEG_QUALITY, mozjpeg: true })
          .toFile(out);
      }
    } catch (err) {
      console.warn(`Skipping ${path.basename(picture.file)}: ${err.message}`);
      continue;
    }
    const { width, height } = await sharp(out).metadata();
    saved.push({
      id: picture.id,
      caption: picture.caption,
      dateLabel: picture.taken ? dateLabel(picture.taken) : '',
      instagramUrl: PROFILE_URL,
      img: `/instagram/${picture.id}.jpg`,
      width,
      height,
    });
  }

  // Drop pictures no longer among the newest.
  const keep = new Set(saved.map(p => `${p.id}.jpg`));
  const removed = fs.readdirSync(imgDir).filter(f => f.endsWith('.jpg') && !keep.has(f));
  removed.forEach(f => fs.rmSync(path.join(imgDir, f)));

  fs.writeFileSync(dataFile, JSON.stringify(saved, null, 2) + '\n');
  console.log(`Saved ${saved.length} pictures to public/instagram (${videoOnly} video-only posts skipped, ${removed.length} old pictures removed); wrote src/other/seated/photos.json`);
} finally {
  if (tmpDir) fs.rmSync(tmpDir, { recursive: true, force: true });
}
