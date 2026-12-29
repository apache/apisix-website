const fs = require('node:fs');
const path = require('node:path');
const { archivedVersions } = require('../../config/apisix-versions');

// Current website builds omit retired versions. Never replace the archive
// with one of those builds just to publish the mirror redirect.
exports.onPostBuild = ({ constants: { PUBLISH_DIR } }) => {
  if (process.env.SITE_NAME !== 'apache-apisix' || process.env.CONTEXT !== 'production') return;

  const routes = archivedVersions.map(({ href }) => new URL(href).pathname);
  routes.push('/docs/apisix/3.2/plugins/key-auth/');
  ['', '/zh'].forEach((locale) => {
    routes.forEach((route) => {
      // Netlify accepts lowercase readme URLs for Docusaurus README directories.
      const file = [route, route.replace(/\/readme\/$/, '/README/')]
        .map((name) => path.join(PUBLISH_DIR, locale, name, 'index.html'))
        .find((name) => fs.existsSync(name));
      if (!file) throw new Error(`Missing APISIX archive: ${locale}${route}`);

      const html = fs.readFileSync(file, 'utf8');
      const assets = html.matchAll(/(?:src|href)="(\/(?:zh\/)?(?:(?:assets|img)\/[^"?#]+|opensearch\.xml))(?=["?#])/g);
      Array.from(assets).forEach(([, asset]) => {
        if (!fs.existsSync(path.join(PUBLISH_DIR, asset))) {
          throw new Error(`Missing archive asset: ${asset}`);
        }
      });
    });
  });
};
