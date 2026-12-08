# Contributing to Apache APISIX Website

Thank you for your interest in contributing to the [Apache APISIX](https://apisix.apache.org/) website!

This repository hosts the website source, blog posts, general community documentation, and site build tooling. For broader Apache APISIX community guidelines, see [How to Contribute](website/docs/general/how-to-contribute.md) and the [Contributor Guide](website/docs/general/contributor-guide.md).

## Where to Contribute

Use the table below to locate the right directory and guide for your change:

| Contribution Type | Location | Related Guide |
| --- | --- | --- |
| Blog posts (English / Chinese) | `blog/en/`, `blog/zh/` | [Blog Contributing Guide](website/docs/general/blog-contributing-guide.md), [SEO Guidelines](CONTRIBUTING-SEO.md) |
| General community docs | `website/docs/general/` | [Documentation Guide](website/docs/general/documentation-guide.md) |
| Website UI, pages, and Astro app | `next/`, `website/` | [README.md](README.md) |
| Project docs (APISIX, Ingress Controller, etc.) | Upstream project repositories (for example, `apache/apisix`) | Synced during build (`yarn sync-docs` / [next/scripts/sync-content.mjs](next/scripts/sync-content.mjs)); do not edit generated doc outputs here |

Looking for an issue to pick up? Browse [good first issues](https://github.com/apache/apisix-website/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) or [open issues](https://github.com/apache/apisix-website/issues).

## For Contributors

### 1. Reporting Issues

- Search [open issues](https://github.com/apache/apisix-website/issues) first to avoid duplicates (see also [Submitting an Issue](website/docs/general/submit-issue.md)).
- Open a [new issue](https://github.com/apache/apisix-website/issues/new/choose) and pick the matching form template (`website`, `documentation`, or `event`), filling in the affected page link, current/desired state, and screenshots when relevant.
- For large layout, routing, or structural changes, open an issue to align on the approach before opening a pull request.

### 2. Local Development and Preview

1. Fork this repository and clone your fork (see [README.md](README.md) for Git remote setup and Dev Container instructions).
2. For Docusaurus workspaces (`blog/`, `doc/`, `website/`):

   ```bash
   yarn
   yarn prepare-data
   yarn start:website   # or yarn start:blog:en / yarn start:blog:zh / yarn start:doc
   ```

3. For the Astro site under `next/` (requires Node.js 22):

   ```bash
   cd next
   npm ci
   npm run build
   ```

### 3. Opening a Pull Request

- Follow [.github/pull_request_template.md](.github/pull_request_template.md): link the related issue (`Fixes: #...`), summarize your changes, and attach screenshots for visual updates.
- Use a clear, conventional PR title prefix matching repository conventions (such as `docs:`, `blog:`, `feat:`, `fix:`, `ci:`, or `test:`).
- Every pull request runs [.github/workflows/lint.yml](.github/workflows/lint.yml) and [.github/workflows/link-check.yml](.github/workflows/link-check.yml). Before requesting review, verify:
  - **Markdown**: `markdownlint '**/*.md' --ignore node_modules` passes (rules in [.markdownlint.yml](.markdownlint.yml)).
  - **Frontmatter & SEO**: New or updated blog posts and docs follow [CONTRIBUTING-SEO.md](CONTRIBUTING-SEO.md) and pass `yarn lint:frontmatter`.
  - **YAML**: Modified YAML files pass `yamllint .`.
  - **Broken links**: `yarn workspace scripts link-checker` passes after `yarn sync-docs`.
  - **Astro checks** (when touching `next/`, shared content, or routing/config): `npm run test:sitemap`, `npm run test:redirects`, `npm run build`, `npm run test:doc-signals`, and `npm run test:e2e` pass under `next/`.

## For Maintainers

When reviewing and merging pull requests in this repository:

- Confirm changes to upstream project documentation are submitted to the respective project repository rather than modifying synced/generated files here.
- Verify all required CI checks (`lint.yml` and `link-check.yml`) pass, including frontmatter and SEO rules for blog posts and documentation.
- Check desktop and mobile preview behavior for UI, routing, or build changes before merging.
- Follow the [Committer Guide](website/docs/general/committer-guide.md) for governance and merge conventions.

## Community & License

- Join community discussions via [Apache APISIX Community Channels](https://apisix.apache.org/docs/general/join/) (Slack and mailing lists).
- Participation is governed by the [Apache Code of Conduct](https://www.apache.org/foundation/policies/conduct), and all contributions are licensed under the [Apache License 2.0](LICENSE).
