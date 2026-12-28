import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import Negotiator from 'negotiator';
import sirv from 'sirv';

const port = Number(process.env.PORT || 4395);
const serve = sirv('out', { dev: true, extensions: ['html'] });
createServer((req, res) => {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Vary', 'Accept');
  res.setHeader('Cache-Control', 'no-store');
  const path = new URL(req.url, 'http://localhost').pathname;
  const preferMarkdown =
    new Negotiator(req).mediaType(['text/html', 'text/markdown']) === 'text/markdown';
  if (preferMarkdown && path.endsWith('/') && existsSync('out' + path + 'index.md')) {
    req.url = path + 'index.md';
  }
  serve(req, res);
}).listen(port, '127.0.0.1', () => console.log('Preview at http://127.0.0.1:' + port));
