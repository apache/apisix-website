# APISIX website and Fumadocs

The [deployment workflow](../../.github/workflows/deploy.yml) builds the current
pages with Astro and merges them with the Docusaurus archives. It uses this
complete site as `next/dist/`, renders the bilingual website and Fumadocs,
and publishes the verified `next/redesign/out/` export to `asf-site`.

[Homepage](screenshots/home.jpg) · [AI Gateway](screenshots/ai.jpg) ·
[Documentation](screenshots/docs.jpg) · [Search](screenshots/search.jpg)

## Build and review

Use Node.js 22.12 or later. Run the following from `next/` after checking out
the release documentation in `.sync/` as in the
[PR workflow](../../.github/workflows/lint.yml). APISIX and Ingress Controller
are the required upstream checkouts.

```sh
npm ci
npm --prefix redesign ci
WEBSITE_REPO="$PWD/.." npm run sync
npm run build:redesign
cd redesign
npm run check
npm run preview
```

Open [the preview](http://127.0.0.1:4395/) and try `/zh/docs/`, `/plugins/#AI`,
`/docs/?q=HTTPRoute` and `/learning-center/apisix-vs-kong/`. The local server
listens on loopback, sends a noindex header and supports Markdown negotiation.

For a prebuilt `next/dist/` that includes Markdown twins, run `npm run build`
inside `next/redesign/`. Historical versions remain on the public site when
the input contains only the current release.

## Browser tests

The tests serve the static export on a separate port and use the GitHub CLI
to check a plugin against the Apache APISIX release branch. Use an authenticated
`gh` session with read access to public repositories. From this directory run

```sh
../node_modules/.bin/playwright install chromium --only-shell
npm test
```

## Content ownership

- Edit product copy in `marketing/`. Each locale uses the same template for
  HTML and Markdown. Shared navigation and the footer use the existing site
  links. The Chinese Kong page lives under `/zh/comparisons/`.
- Edit documentation in the upstream project. The adapter in
  `scripts/content.mjs` reads rendered articles, version selectors, navigation
  and metadata. Its selectors depend on the Astro markup. Run `npm run check`
  after changing those templates.
- The interactive Admin API and Control API references retain their original
  renderer. Other projects and archived routes remain available when present
  in the input tree. The sidebar focuses on APISIX and Ingress Controller.
- Search indexes are generated per language. `scripts/search.mjs` maps common
  queries to plugin names and article sections. `scripts/zh.json` contains
  localized labels, summaries and legacy anchors. Both dialogs use
  `marketing/public/search.js` for ranking and matching. The main site loads
  the documentation and site indexes when the search dialog opens.

With a complete site as input, run `EXPECT_DOCUSARUS_ROUTES=true npm test`
to exercise local archive navigation and feed links. The deployment workflow
tests a disposable copy using local assets before uploading the original export.
