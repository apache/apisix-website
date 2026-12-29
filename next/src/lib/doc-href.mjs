// Apache redirects the historical Ingress FAQ directory to the overview.
// Its current chapter remains available at the explicit static file.
export function docHref(href) {
  // The English next/FAQ/ prefix also redirects its files to the stable
  // overview. Keep readers in the version they chose.
  if (href === '/docs/ingress-controller/next/FAQ/') return '/docs/ingress-controller/next/overview/';
  return href.endsWith('/docs/ingress-controller/FAQ/') ? href + 'index.html' : href;
}
