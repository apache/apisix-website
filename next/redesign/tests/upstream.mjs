import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

export const { versions } = createRequire(import.meta.url)('../../../config/apisix-versions.js');

export function readSource(path) {
  const url =
    'repos/apache/apisix/contents/docs/en/latest/' + path + '?ref=release/' + versions.at(-1);
  const content = execFileSync('gh', ['api', url, '--jq', '.content'], {
    encoding: 'utf8',
    timeout: 20000,
  });
  return Buffer.from(content, 'base64').toString();
}
