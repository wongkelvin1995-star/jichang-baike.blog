import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const directory = resolve('dist');
const type = new Map([
  ['.html', 'text/html; charset=utf-8'], ['.svg', 'image/svg+xml'], ['.css', 'text/css; charset=utf-8'],
  ['.png', 'image/png'],
  ['.mjs', 'text/javascript; charset=utf-8'], ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'], ['.xml', 'application/xml; charset=utf-8'], ['.txt', 'text/plain; charset=utf-8']
]);
const headerRules = new Map();
let route;
for (const line of (await readFile(resolve(directory, '_headers'), 'utf8')).split(/\r?\n/)) {
  if (line.startsWith('/')) {
    route = line.trim();
    headerRules.set(route, {});
  } else if (route && line.trim()) {
    const [key, ...value] = line.trim().split(':');
    headerRules.get(route)[key] = value.join(':').trim();
  }
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    for (const [pattern, headers] of headerRules) {
      if (pattern === url.pathname || (pattern.endsWith('*') && url.pathname.startsWith(pattern.slice(0, -1)))) {
        for (const [key, value] of Object.entries(headers)) res.setHeader(key, value);
      }
    }
    const file = resolve(directory, '.' + decodeURIComponent(url.pathname));
    if (file !== directory && !file.startsWith(directory + sep)) throw new Error('outside root');
    const info = await stat(file);
    if (info.isDirectory() && !url.pathname.endsWith('/')) {
      res.writeHead(308, { Location: url.pathname + '/' + url.search }).end();
      return;
    }
    const full = info.isDirectory() ? resolve(file, 'index.html') : file;
    const body = await readFile(full);
    res.setHeader('Content-Type', type.get(extname(full)) ?? 'application/octet-stream');
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex' });
    const body = await readFile(resolve(directory, '404.html')).catch(() => '404');
    res.end(req.method === 'HEAD' ? undefined : body);
  }
}).listen(Number(process.argv[2] || 4321), '127.0.0.1', function () {
  console.log('http://127.0.0.1:' + this.address().port);
});
