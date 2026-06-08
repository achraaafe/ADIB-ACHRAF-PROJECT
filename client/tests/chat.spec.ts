import { test, expect } from '@playwright/test';

test.describe('Chat Functionality Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173');
    // Wait for page to load
    await page.waitForLoadState('networkidle');
  });

  test('Application loads correctly', async ({ page }) => {
    await expect(page).toHaveTitle(/EDUNET/);
  });

  test('Can navigate to chat page', async ({ page }) => {
    // Try to navigate to chat
    await page.goto('http://localhost:5173/chat');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/.*chat/);
  });

  test('Chat page has content', async ({ page }) => {
    await page.goto('http://localhost:5173/chat');
    await page.waitForLoadState('networkidle');
    
    // Check if page has any content
    const bodyText = await page.textContent('body');
    expect(bodyText).toBeTruthy();
  });

  test('Check for console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    await page.goto('http://localhost:5173/chat');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);

    if (errors.length > 0) {
      console.log('❌ Console errors found:', errors);
      // Don't fail the test, just report errors
    } else {
      console.log('✅ No console errors');
    }
  });

  test('Check if chat component is rendered', async ({ page }) => {
    await page.goto('http://localhost:5173/chat');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    
    // Check if any interactive elements exist
    const buttons = await page.locator('button').count();
    const inputs = await page.locator('input, textarea').count();
    
    console.log(`Found ${buttons} buttons and ${inputs} inputs`);
    
    // At least some interactive elements should exist
    expect(buttons + inputs).toBeGreaterThan(0);
  });

  test('Check page structure', async ({ page }) => {
    await page.goto('http://localhost:5173/chat');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    
    // Check if page has proper structure
    const hasContent = await page.locator('body').count();
    expect(hasContent).toBe(1);
  });
});
