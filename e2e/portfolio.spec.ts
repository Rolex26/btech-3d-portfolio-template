import { expect, test } from '@playwright/test';

test.describe('B.Tech 3D Portfolio cross-browser verification', () => {
  test('renders 3D scene or clean fallback, animates across scroll, and passes zero-error interactive checks', async ({
    page,
  }, testInfo) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.goto('/', { waitUntil: 'networkidle' });

    // 1. Verify all 6 required sections exist in DOM
    for (const id of ['hero', 'about', 'projects', 'skills', 'education', 'contact']) {
      await expect(page.locator(`#${id}`)).toBeAttached();
    }

    // 2. Verify 3D WebGL canvas initializes or cleanly mounts fallback without crashing
    const canvas = page.getByTestId('portfolio-3d-canvas');
    const fallback = page.getByTestId('scene-fallback');
    await expect(canvas.or(fallback)).toBeVisible({ timeout: 10_000 });

    if (await canvas.count()) {
      await expect(canvas).toHaveAttribute('data-scene-status', 'ready', {
        timeout: 10_000,
      });
      const box = await canvas.boundingBox();
      expect(box?.width).toBeGreaterThan(300);
      expect(box?.height).toBeGreaterThan(300);
    }

    // 3. Verify zero horizontal overflow across viewports
    const overflowX = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflowX).toBeLessThanOrEqual(1);

    // 4. Verify scroll choreography & CSS progress update smoothly across sections
    await page.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight * 0.45);
    });

    await expect
      .poll(
        () =>
          page.evaluate(() =>
            parseFloat(
              getComputedStyle(document.documentElement).getPropertyValue('--scroll-progress') ||
                '0',
            ),
          ),
        { timeout: 5000 },
      )
      .toBeGreaterThan(0.2);

    // 5. Verify animation loop remains responsive and unblocked across frames
    const rafFrames = await page.evaluate(async () => {
      return new Promise<number>((resolve) => {
        let frames = 0;
        const start = performance.now();
        function count() {
          frames += 1;
          if (performance.now() - start >= 700 || frames >= 6) {
            resolve(frames);
          } else {
            requestAnimationFrame(count);
          }
        }
        requestAnimationFrame(count);
      });
    });
    expect(rafFrames).toBeGreaterThanOrEqual(2);

    // 6. Test theme toggle (Dark -> Light -> Dark)
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    const themeToggleBtn = page.getByRole('button', {
      name: /switch to (light blueprint|dark obsidian) theme/i,
    });
    await themeToggleBtn.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await themeToggleBtn.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    // 7. Test Project Filter + Case Study Modal + Escape close
    await page.locator('#projects').scrollIntoViewIfNeeded();
    await page.getByRole('tab', { name: 'Systems & AI' }).click();
    await expect(page.getByText('PulseEdge Telemetry')).toBeVisible();
    await page.getByRole('button', { name: /inspect architecture/i }).first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();

    // 8. Test Skills tab + Education accordion
    await page.evaluate(() => {
      const el = document.getElementById('skills');
      if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 72);
    });
    await page.getByRole('tab', { name: 'Frontend & 3D' }).click();
    await expect(
      page.locator('#skills').getByRole('heading', { name: 'Three.js / WebGL' }),
    ).toBeVisible();

    await page.locator('#education').scrollIntoViewIfNeeded();
    await expect(
      page.getByText(/B\.Tech in Computer Science & Engineering/i),
    ).toBeVisible();

    // 9. Test Contact form validation & successful submission
    await page.locator('#contact').scrollIntoViewIfNeeded();
    await page.getByRole('textbox', { name: /your name/i }).fill('Ananya Verma');
    await page.getByRole('textbox', { name: /email address/i }).fill('ananya@techcorp.dev');
    await page
      .getByRole('textbox', { name: /message/i })
      .fill('Would love to chat about a Summer 2027 engineering internship.');
    await page.getByRole('button', { name: /send inquiry/i }).click();
    await expect(page.getByText(/message ready & logged/i)).toBeVisible({ timeout: 5000 });

    // 10. Desktop-specific HUD orbit check
    if (!testInfo.project.name.includes('mobile')) {
      const orbitBtn = page.getByRole('button', { name: /orbit 3d/i });
      if (await orbitBtn.isVisible()) {
        await orbitBtn.click();
        await expect(page.getByRole('button', { name: /dragging 3d/i })).toBeVisible();
        await page.getByRole('button', { name: /reset 3d rotation/i }).click();
        await page.getByRole('button', { name: /dragging 3d/i }).click();
      }
    }

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
