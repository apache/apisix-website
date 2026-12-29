// Apache sends 3.2 plugin requests here. Keep even missing pages local so
// they can return 404 instead of bouncing back to Apache.
const archivedDocs = /^\/(?:zh\/)?docs\/apisix\/(?:2\.(?:[4-9]|1[0-5])|3\.\d)(?:\/|$)/;
const archiveAssets = /^\/(?:zh\/)?(?:(?:assets|img)\/|opensearch\.xml$)/;

export default function mirrorRedirect(request) {
  const { hostname, pathname, search } = new URL(request.url);
  if (hostname === 'apache-apisix.netlify.app') {
    if (archivedDocs.test(pathname) || archiveAssets.test(pathname)) return;
  } else if (hostname !== 'master--apache-apisix.netlify.app') {
    return;
  }

  return Response.redirect(`https://apisix.apache.org${pathname}${search}`, 301);
}
