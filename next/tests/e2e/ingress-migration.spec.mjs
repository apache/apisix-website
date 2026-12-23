import { expect, test } from '@playwright/test';

test('readers can follow the ingress-nginx migration and verify the timeout policy', async ({ page, request }) => {
  await page.goto('/learning-center/api-gateway-for-microservices/');
  await page.getByRole('link', { name: 'Migrate from ingress-nginx to Kubernetes Gateway API' }).click();
  await expect(page).toHaveURL('/learning-center/kubernetes-api-gateway/#migrate-from-ingress-nginx-to-gateway-api');
  await expect(page.locator('h2:target')).toBeInViewport();

  const article = page.locator('article');
  const manifests = article.locator('pre').filter({ hasText: 'apiVersion:' });
  await expect(manifests).toHaveCount(2);
  await expect(manifests.first()).toContainText(/^ +nginx\.ingress\.kubernetes\.io\/rewrite-target: \/\$2$/m);
  await expect(manifests.last()).toContainText('kind: HTTPRoute');
  await expect(manifests.last()).toContainText(/^ +replacePrefixMatch: \/$/m);
  await expect(article.getByRole('heading', { name: 'Cut over and roll back' })).toBeVisible();

  const policy = article.getByRole('link', { name: 'BackendTrafficPolicy.spec.timeout' });
  const target = await policy.getAttribute('href');
  expect((await request.get(target)).ok()).toBeTruthy();
  await policy.click();
  await page.waitForURL(target, { waitUntil: 'domcontentloaded' });
  await expect(page.locator(':target')).toHaveText('BackendTrafficPolicySpec');
});
