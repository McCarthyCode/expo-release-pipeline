// Serves the static web export (dist/) the way a static host with Expo
// Router's rewrites would: a request for /article/some-slug gets
// dist/article/[slug].html, which then renders that article in the browser.
// `npx expo serve` serves only files that exist, so it answers 404 for every
// dynamic route loaded directly (a reload, a shared link), which the e2e
// suite does all the time.
//
// Usage: node e2e/serve.mjs [dist directory] (PORT, default 8081)
// Node built-ins only; for local testing, not production.
import { createReadStream } from 'node:fs';
import { readdir, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, relative, resolve, sep } from 'node:path';

const root = resolve(process.argv[2] ?? 'dist');
const port = Number(process.env.PORT ?? 8081);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.map': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

async function htmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) return htmlFiles(path);
      return entry.name.endsWith('.html') ? [path] : [];
    }),
  );
  return nested.flat();
}

// Each exported page as a route: `article/[slug].html` matches /article/<one segment>,
// `[...rest].html` any remainder. Static segments win over dynamic ones.
const routes = (await htmlFiles(root))
  .map((file) => {
    const segments = relative(root, file).slice(0, -'.html'.length).split(sep);
    if (segments.at(-1) === 'index') segments.pop();
    return { file, segments };
  })
  .filter(({ segments }) => !segments.some((s) => s.startsWith('+') || s.startsWith('_')))
  .sort((a, b) => rank(a.segments) - rank(b.segments));

function rank(segments) {
  return segments.reduce(
    (total, s) => total * 3 + (s.startsWith('[...') ? 2 : s.startsWith('[') ? 1 : 0),
    0,
  );
}

function matches(segments, parts) {
  for (let i = 0; i < segments.length; i += 1) {
    if (segments[i].startsWith('[...')) return parts.length > i;
    if (i >= parts.length) return false;
    if (!segments[i].startsWith('[') && segments[i] !== parts[i]) return false;
  }
  return segments.length === parts.length;
}

async function isFile(path) {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

async function resolvePath(pathname) {
  const file = resolve(root, `.${pathname}`);
  const inside = (path) => path.startsWith(root + sep);
  for (const candidate of [file, `${file}.html`, join(file, 'index.html')]) {
    // Each candidate on its own: for `/`, `${file}.html` would be dist.html,
    // beside dist/ rather than in it.
    if (inside(candidate) && (await isFile(candidate))) return { file: candidate, status: 200 };
  }
  const parts = pathname.split('/').filter(Boolean);
  const route = routes.find(({ segments }) => matches(segments, parts));
  if (route) return { file: route.file, status: 200 };
  const notFound = join(root, '+not-found.html');
  return (await isFile(notFound)) ? { file: notFound, status: 404 } : null;
}

createServer(async (req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
  } catch {
    res.writeHead(400).end('Bad request');
    return;
  }
  const found = await resolvePath(pathname);
  if (!found) {
    res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found');
    return;
  }
  res.writeHead(found.status, {
    'Content-Type': TYPES[extname(found.file)] ?? 'application/octet-stream',
    'Cache-Control': 'no-cache',
  });
  createReadStream(found.file).pipe(res);
}).listen(port, () => {
  console.log(`Serving ${relative(process.cwd(), root) || '.'} at http://localhost:${port}`);
});
