// Turns the markdown in _posts, _work and _other into JSON the app
// imports. Replaces the old marky-mark based assembleContent.js; the output
// shape is the same: one { content, meta } file per post, plus posts.json
// (newest first), and work.json and other.json (meta only, in file order).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { Marked } from 'marked';
import { gfmHeadingId } from 'marked-gfm-heading-id';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const postsSrc = path.join(root, '_posts');
const workSrc = path.join(root, '_work');
const otherSrc = path.join(root, '_other');
const otherViews = path.join(root, 'src/other');
const outDir = path.join(root, 'src/content');
const postsOut = path.join(outDir, 'posts');
const workOut = path.join(outDir, 'work');
const otherOut = path.join(outDir, 'other');

// Posts link to their own sections by heading id (#html-and-css-set-up).
const marked = new Marked(gfmHeadingId());

const markdownFiles = dir => fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort();

function parse(file) {
  const { data, content } = matter(fs.readFileSync(file, 'utf8'));
  // gray-matter parses dates into Date objects; keep them as ISO strings.
  const meta = JSON.parse(JSON.stringify(data));
  return { meta, content };
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(postsOut, { recursive: true });
fs.mkdirSync(workOut, { recursive: true });
fs.mkdirSync(otherOut, { recursive: true });

const posts = markdownFiles(postsSrc).map(file => {
  const { meta, content } = parse(path.join(postsSrc, file));
  const name = path.basename(file, '.md');
  fs.writeFileSync(
    path.join(postsOut, `${name}.json`),
    JSON.stringify({ content: marked.parse(content), meta })
  );
  return meta;
});
fs.writeFileSync(path.join(postsOut, 'posts.json'), JSON.stringify(posts.reverse()));

// Work and other cards may use inline markdown, links included, in their
// desc; descHtml is it rendered, with links opening in a new tab.
const withDescHtml = meta => (meta.desc ? {
  ...meta,
  descHtml: marked.parseInline(meta.desc).replace(/<a /g, '<a target="_blank" rel="noreferrer" '),
} : meta);

const work = markdownFiles(workSrc).map(file => withDescHtml(parse(path.join(workSrc, file)).meta));
fs.writeFileSync(path.join(workOut, 'work.json'), JSON.stringify(work));

// An other card with `view: <name>` opens /other/<name>: the whole page in
// src/other/<name>/page.jsx, or the view in src/other/<name>/index.jsx.
const hasView = name => ['page.jsx', 'index.jsx'].some(f => fs.existsSync(path.join(otherViews, name, f)));
const other = markdownFiles(otherSrc).map(file => {
  const { meta } = parse(path.join(otherSrc, file));
  if (meta.view && !hasView(meta.view)) {
    throw new Error(`_other/${file} names view "${meta.view}", but src/other/${meta.view} has no page.jsx or index.jsx`);
  }
  return withDescHtml(meta);
});
fs.writeFileSync(path.join(otherOut, 'other.json'), JSON.stringify(other));

console.log(`Built ${posts.length} posts, ${work.length} work entries and ${other.length} other entries into src/content`);
