// The platform checks itself after every update: the operator runs the chart's
// test (zae doctor --sign-in, as its own test account) and records the verdict
// in the Zaentrum's status, and the portal's operator console shows it. This
// test only reads the card; it never presses "verify now", which would ask the
// operator for a run.
import { portal } from '../../support/apps';
import { expect, test } from '../../support/fixtures';

test('the operator console shows the platform’s last check of itself, and that it passed', async ({ page, open, snap }) => {
  await open(portal, '/operator');
  await expect(page.getByText('verification', { exact: true }), 'the verification card').toBeVisible();
  // Every image update starts a run, so the suite can arrive while one is in
  // flight: its badge says "running" until the verdict lands (under a minute).
  // Read the verdict, not the run: reload until none is running.
  await expect(async () => {
    await page.reload();
    await expect(page.getByText('verification', { exact: true })).toBeVisible();
    await expect(page.getByText('running', { exact: true })).toHaveCount(0);
  }, 'no verification run is still in flight').toPass({ timeout: 150_000, intervals: [5_000, 10_000] });
  // The verdict, and every check counted: a failed check would name itself below the counts.
  // A field of the card: its name, then its value.
  const field = (name: string) =>
    page.locator('label.op__field').filter({ has: page.locator('.op__field-label', { hasText: new RegExp(`^${name}$`) }) });
  await expect(field('result').getByText('passed', { exact: true }), 'the result badge').toBeVisible();
  // The counts: one line on a portal before zaentrum-portal#72, then a field each.
  await expect(
    page.getByText(/^\d+ passed · 0 failed$/).or(field('failed').getByText('0', { exact: true })),
    'no check failed',
  ).toBeVisible();
  // An administrator can ask for another run; the button is there and idle.
  await expect(page.getByRole('button', { name: 'verify now' })).toBeEnabled();
  await snap('operator console: verification');
});
