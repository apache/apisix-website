// Apache redirects the historical Ingress FAQ directory to the overview.
// Its current chapter remains available at the explicit static file.
export function docHref(href) {
  return href.endsWith('/docs/ingress-controller/FAQ/') ? href + 'index.html' : href;
}
