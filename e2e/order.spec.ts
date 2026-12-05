import { test, expect } from '@playwright/test'

test('place an order end to end', async ({ page }) => {
  // Go to home page
  await page.goto('/')
  await expect(page.locator('h1')).toContainText('Take Ownership', { timeout: 10000 })

  // Find an in-stock product and click it
  const productLink = page.locator('a[href^="/products/"]').first()
  await expect(productLink).toBeVisible()
  await productLink.click()

  // Add to cart
  const addBtn = page.getByRole('button', { name: /thêm vào giỏ/i })
  await expect(addBtn).toBeVisible({ timeout: 5000 })
  await addBtn.click()
  await expect(addBtn).toContainText(/đã thêm/i)

  // Go to cart
  await page.click('a[href="/cart"]')
  await expect(page.locator('h1')).toContainText('Giỏ hàng')

  // Go to checkout
  await page.click('a[href="/checkout"]')
  await expect(page.locator('h1')).toContainText('Thanh toán')

  // Fill form
  await page.fill('input[placeholder="Nguyễn Văn A"]', 'Nguyen Test')
  await page.fill('input[placeholder="0901234567"]', '0901234567')
  await page.fill('input[placeholder="email@example.com"]', 'test@example.com')
  await page.fill('input[placeholder*="123 Đường"]', '123 Test Street, Q1, HCM')

  // Submit
  await page.click('button[type="submit"]')

  // Confirmation page
  await expect(page.locator('h1')).toContainText('thành công', { timeout: 10000 })
  await expect(page.locator('text=TO-')).toBeVisible()
})
