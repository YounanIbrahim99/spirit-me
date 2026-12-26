// Local preview: node serve.js, then open http://localhost:4173
const http = require('http'), fs = require('fs'), path = require('path');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.ttf': 'font/ttf', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
http.createServer((q, s) => {
  const f = path.join(__dirname, path.normalize(decodeURIComponent(q.url.split('?')[0])).replace(/[\\/]$/, '/index.html'));
  if (!f.startsWith(__dirname + path.sep)) { s.writeHead(403).end(); return; }
  fs.readFile(f, (e, d) => e ? s.writeHead(404).end('Not found') : s.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(d));
}).listen(4173, '127.0.0.1', () => console.log('http://localhost:4173'));
