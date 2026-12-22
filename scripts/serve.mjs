// Local preview server for the static site. Behaves like GitHub Pages for missing pages (serves 404.html with status 404).
// Run: npm start  (then open the address it prints)
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const TYPES = {
  '.pdf': 'application/pdf',
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.png': 'image/png',
};

const SITE = /^(index\.html|404\.html|experience\.html|robots\.txt|cv\.pdf|assets\/.+)$/;

export function startServer(port = 4173) {
  const server = createServer(async (req, res) => {
    try {
      let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (path.endsWith('/')) path += 'index.html';
      const file = normalize(join(ROOT, path));
      if (!file.startsWith(ROOT + sep)) throw new Error('outside root');
      // Serve only the site, never docs, tests, .git or other files in this folder (matters when shared through a tunnel).
      const rel = file.slice(ROOT.length + 1).split(sep).join('/');
      if (!SITE.test(rel)) throw new Error('not part of the site');
      const info = await stat(file);
      if (!info.isFile()) throw new Error('not a file');
      res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
      res.end(await readFile(file));
    } catch {
      res.writeHead(404, { 'content-type': TYPES['.html'] });
      res.end(await readFile(join(ROOT, '404.html')).catch(() => 'Not found'));
    }
  });
  return new Promise((ok) => server.listen(port, '127.0.0.1', () => ok(server)));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = await startServer(Number(process.env.PORT) || 4173);
  console.log(`Portfolio running at http://localhost:${server.address().port}  (Ctrl+C to stop)`);
}
