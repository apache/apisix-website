// Exercise mod_dir and mod_rewrite together, using the real build and repository .htaccess.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { expect, request } from '@playwright/test';

const mac = process.platform === 'darwin';
const binary = mac ? '/usr/sbin/httpd' : '/usr/sbin/apache2';
const modules = mac ? '/usr/libexec/apache2' : '/usr/lib/apache2/modules';
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'apisix-httpd-'));
const dist = path.resolve(import.meta.dirname, '../dist');
const origin = 'http://127.0.0.1:4399';
const query = '?ref=docs&lang=en';
const pages = ['/', '/zh/', '/docs/apisix/installation-guide/', '/zh/docs/apisix/installation-guide/'];
const faq = '/docs/ingress-controller/FAQ/';
const client = await request.newContext({ baseURL: origin, maxRedirects: 0, timeout: 5000 });

async function redirect(from, to) {
  const response = await client.get(from + query, { headers: { Accept: 'text/markdown' } });
  expect(response.status(), from).toBe(301);
  expect(response.headers().location).toBe(origin + to + query);
}

async function representation(url, accept, extension) {
  const response = await client.get(url + query, { headers: { Accept: accept } });
  expect(response.status(), url).toBe(200);
  expect(response.headers()['content-type'].split(';')[0]).toBe(extension === 'md' ? 'text/markdown' : 'text/html');
  expect(response.headers().vary).toMatch(/(?:^|,)\s*Accept\s*(?:,|$)/i);
  const file = url.endsWith('/') ? url + 'index.' + extension : url;
  expect(await response.text()).toBe(fs.readFileSync(path.join(dist, file), 'utf8'));
}

let server;
try {
  for (const url of [...pages, faq]) {
    const dir = path.join(root, 'site', url);
    fs.mkdirSync(dir, { recursive: true });
    for (const file of ['index.html', 'index.md']) {
      fs.copyFileSync(path.join(dist, url, file), path.join(dir, file));
    }
  }
  fs.copyFileSync(path.resolve(dist, '../../.htaccess'), root + '/site/.htaccess');
  const load = ['mpm_event', ...(mac ? ['unixd'] : []), 'authz_core', 'authz_host', 'mime',
    'dir', 'alias', 'rewrite', 'speling', 'expires', 'headers'];
  fs.writeFileSync(root + '/httpd.conf', `
ServerRoot "${root}"
DefaultRuntimeDir "${root}"
PidFile "${root}/httpd.pid"
ErrorLog "${root}/error.log"
Listen ${new URL(origin).host}
ServerName 127.0.0.1
${load.map((name) => `LoadModule ${name}_module ${modules}/mod_${name}.so`).join('\n')}
TypesConfig /dev/null
AddType text/html .html
DirectoryIndex index.html
DocumentRoot "${root}/site"
<Directory "${root}/site">
  Require local
  Options FollowSymLinks
  AllowOverride All
</Directory>
`);
  server = spawn(binary, ['-X', '-f', root + '/httpd.conf'], { stdio: 'inherit' });
  await once(server, 'spawn');
  await expect.poll(() => fs.existsSync(root + '/httpd.pid') || server.exitCode !== null).toBe(true);
  expect(server.exitCode).toBeNull();
  for (const url of pages) {
    if (url !== '/') await redirect(url.slice(0, -1), url);
    await representation(url, 'text/markdown', 'md');
    await representation(url, 'text/html, text/markdown;q=0', 'html');
  }
  await redirect(faq, '/docs/ingress-controller/overview/');
  await representation(faq + 'index.html', 'text/html', 'html');
  console.log('Apache Markdown negotiation, slash redirects and the legacy FAQ redirect passed.');
} catch (error) {
  if (fs.existsSync(root + '/error.log')) console.error(fs.readFileSync(root + '/error.log', 'utf8'));
  throw error;
} finally {
  await client.dispose();
  if (server?.pid && server.exitCode === null && server.signalCode === null) {
    const exited = once(server, 'exit');
    server.kill();
    await exited;
  }
  fs.rmSync(root, { recursive: true, force: true });
}
