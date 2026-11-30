// The portal's home page links the apps where this suite drives them, so a
// moved mount fails here first, with the path that moved.
import { catalogConsole, chino, portal } from '../../support/apps';
import { env } from '../../support/env';
import { expect, test } from '../../support/fixtures';

test('the home page links the web client and the catalog console, each in its space', async ({ page, open, snap }) => {
  await open(portal, '/');
  const main = page.getByRole('main');
  const spaces = page.getByRole('navigation', { name: 'spaces' });
  // The home page opens on its first space, apps: the space's name is the
  // page's one main heading, and the bar marks it as the current page.
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('apps');
  await expect(spaces.getByRole('link', { name: 'apps', exact: true })).toHaveAttribute('aria-current', 'page');
  await expect(main.locator(`a[href="${env.chinoPath}"]`), `a tile linking ${chino.url()}`).toBeVisible();
  await snap('home page, apps');

  // manage holds the catalog's apps, at an address of its own.
  await spaces.getByRole('link', { name: 'manage', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`${env.portalPath.replace(/\/$/, '')}/spaces/manage$`));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('manage');
  await expect(
    main.locator(`a[href="${env.consolePath}"]`),
    `a tile linking ${catalogConsole.url()}`,
  ).toBeVisible();
  await snap('home page, manage');

  // The admin's own space: the account really is an administrator, and the
  // user menu's settings leads to it.
  await page.getByRole('button', { name: /, user menu$/ }).click();
  await page.getByRole('menuitem', { name: 'settings' }).click();
  await expect(page).toHaveURL(new RegExp(`${env.portalPath.replace(/\/$/, '')}/spaces/settings$`));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('settings');
  await expect(spaces.getByRole('link', { name: 'settings', exact: true })).toHaveAttribute('aria-current', 'page');
  await snap('home page, settings');
});
