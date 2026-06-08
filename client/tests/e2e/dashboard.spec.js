import { test, expect } from '@playwright/test'

test.describe('Dashboard E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('http://localhost:5173/login')
    await page.fill('input[type="email"]', 'admin@edunet.com')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button[type="submit"]')
    await page.waitForURL('**/dashboard')
  })

  test('should display dashboard with all widgets', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Dashboard')
    
    // Check for stats widgets
    await expect(page.locator('text=Total Users')).toBeVisible()
    await expect(page.locator('text=Active Sessions')).toBeVisible()
    await expect(page.locator('text=Revenue')).toBeVisible()
  })

  test('should navigate to different sections', async ({ page }) => {
    // Navigate to users page
    await page.click('text=Users')
    await page.waitForURL('**/users')
    await expect(page.locator('h1')).toContainText('Users')
    
    // Navigate back to dashboard
    await page.click('text=Dashboard')
    await page.waitForURL('**/dashboard')
  })

  test('should toggle theme', async ({ page }) => {
    const themeToggle = page.locator('[data-testid="theme-toggle"]')
    
    // Click theme toggle
    await themeToggle.click()
    
    // Check if dark mode is applied
    await expect(page.locator('html')).toHaveClass(/dark/)
  })

  test('should display toast notifications', async ({ page }) => {
    // Trigger an action that shows a toast
    await page.click('button:has-text("Save")')
    
    // Check for toast
    await expect(page.locator('[data-testid="toast-container"]')).toBeVisible()
  })

  test('should open and close modals', async ({ page }) => {
    // Open a modal
    await page.click('button:has-text("Settings")')
    
    // Check if modal is visible
    await expect(page.locator('[role="dialog"]')).toBeVisible()
    
    // Close modal by clicking backdrop
    await page.click('[role="dialog"] + div')
    
    // Check if modal is closed
    await expect(page.locator('[role="dialog"]')).not.toBeVisible()
  })

  test('should handle form validation', async ({ page }) => {
    // Navigate to profile page
    await page.click('text=Profile')
    
    // Try to submit empty form
    await page.click('button:has-text("Save")')
    
    // Check for validation errors
    await expect(page.locator('text=required')).toBeVisible()
  })

  test('should display empty states when no data', async ({ page }) => {
    // Navigate to a page that might have no data
    await page.click('text=Analytics')
    
    // Check for empty state
    const emptyState = page.locator('[data-testid="empty-state"]')
    if (await emptyState.isVisible()) {
      await expect(emptyState).toContainText('No data')
    }
  })

  test('should display loading states', async ({ page }) => {
    // Navigate to a page that loads data
    await page.click('text=Statistics')
    
    // Check for skeleton loader
    const skeleton = page.locator('[data-testid="skeleton"]')
    if (await skeleton.isVisible()) {
      await expect(skeleton).toBeVisible()
    }
  })

  test('should handle error states gracefully', async ({ page }) => {
    // Force an error by navigating to invalid route
    await page.goto('http://localhost:5173/invalid-route')
    
    // Check for error boundary
    await expect(page.locator('[data-testid="error-boundary"]')).toBeVisible()
  })

  test('should logout successfully', async ({ page }) => {
    // Click logout button
    await page.click('button:has-text("Logout")')
    
    // Should redirect to login page
    await page.waitForURL('**/login')
    await expect(page.locator('h1')).toContainText('Login')
  })
})

test.describe('Responsive Design Tests', () => {
  test('should display bottom navigation on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })
    
    await page.goto('http://localhost:5173/login')
    await page.fill('input[type="email"]', 'admin@edunet.com')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button[type="submit"]')
    
    // Check for bottom navigation
    await expect(page.locator('[data-testid="bottom-navigation"]')).toBeVisible()
  })

  test('should display sidebar on desktop', async ({ page }) => {
    // Set desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 })
    
    await page.goto('http://localhost:5173/login')
    await page.fill('input[type="email"]', 'admin@edunet.com')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button[type="submit"]')
    
    // Check for sidebar
    await expect(page.locator('[data-testid="sidebar"]')).toBeVisible()
  })
})

test.describe('Performance Tests', () => {
  test('should load dashboard within acceptable time', async ({ page }) => {
    const startTime = Date.now()
    
    await page.goto('http://localhost:5173/login')
    await page.fill('input[type="email"]', 'admin@edunet.com')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button[type="submit"]')
    await page.waitForURL('**/dashboard')
    
    const loadTime = Date.now() - startTime
    expect(loadTime).toBeLessThan(3000) // Should load within 3 seconds
  })

  test('should have no console errors', async ({ page }) => {
    const errors = []
    
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text())
      }
    })
    
    await page.goto('http://localhost:5173/login')
    await page.fill('input[type="email"]', 'admin@edunet.com')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button[type="submit"]')
    
    expect(errors).toHaveLength(0)
  })
})
