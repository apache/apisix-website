import { createServer } from 'node:http';
import Negotiator from 'negotiator';
import sirv from 'sirv';

const port = Number(process.env.PORT || 4395);
const directory = process.env.PREVIEW_SITE_DIR || 'out';
const serve = sirv(directory, { dev: true, extensions: ['html'] });
const serveMarkdown = sirv(directory, { dev: true, extensions: ['md', 'html'] });
const markdown = 'text/markdown;charset=utf-8';
createServer((req, res) => {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Vary', 'Accept');
  res.setHeader('Cache-Control', 'no-store');
  // sirv uses decodeURI, which keeps %26 escaped even inside a path segment.
  req.url = req.url.replace(/^[^?]+/, (path) => path.replaceAll('%26', '&'));
  const preferMarkdown =
    /(?:^|,)\s*text\/markdown\s*(?:;|,|$)/i.test(req.headers.accept) &&
    new Negotiator(req).mediaType(['text/html;charset=utf-8', markdown]) === markdown;
  // Let sirv decode the path and resolve directory indexes for either format.
  const respond = preferMarkdown ? serveMarkdown : serve;
  respond(req, res);
}).listen(port, '127.0.0.1', () => console.log('Preview at http://127.0.0.1:' + port));
