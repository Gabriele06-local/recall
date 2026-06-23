import { test, expect } from '@playwright/test';

test.describe('Recall E2E', () => {
  test('capture note, search, retrieve, and delete', async ({ page }) => {
    await page.goto('/');

    // Should see the capture input
    const input = page.getByPlaceholder(/Capture a thought/);
    await expect(input).toBeVisible();

    // Capture a note
    await input.fill('Test note ' + Date.now());
    await page.keyboard.press('Enter');

    // Should see the note in the timeline
    const noteText = page.getByText('Test note');
    await expect(noteText).toBeVisible({ timeout: 5000 });

    // Switch to search mode
    await page.getByRole('button', { name: /Search/ }).click();

    // Search for the note
    const searchInput = page.getByPlaceholder(/Search everything/);
    await searchInput.fill('Test note');
    await page.keyboard.press('Enter');

    // Should find the note
    await expect(noteText).toBeVisible({ timeout: 5000 });

    // Switch back to capture mode
    await page.getByRole('button', { name: /Capture/ }).click();

    // Find delete button and delete
    const deleteBtn = page.locator('[aria-label="Delete note"]').first();
    await deleteBtn.click();

    // Note should be removed
    await expect(noteText).not.toBeVisible({ timeout: 5000 });
  });

  test('capture a URL and see preview', async ({ page }) => {
    await page.goto('/');

    const input = page.getByPlaceholder(/Capture a thought/);
    await input.fill('https://example.com');
    await page.keyboard.press('Enter');

    // Should show link type note with domain
    await expect(page.getByText('example.com')).toBeVisible({ timeout: 5000 });
  });
});
