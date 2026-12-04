import { test, expect } from '@playwright/test'

// automationexercise.com serves heavy Google ads, including full-screen "vignette"
// ads that cover the page and hijack clicks. Blocking ad hosts keeps the check
// focused on the shop itself and avoids flaky failures.
const AD_HOSTS = /googlesyndication|doubleclick|googleadservices|adservice\.google|fundingchoicesmessages/

test('Shop: add product to cart and reach signup at checkout', async ({ page }) => {
  await page.route(AD_HOSTS, (route) => route.abort())

  // The GDPR consent dialog only appears in some regions (e.g. Checkly's EU
  // locations) and can show up late. A locator handler dismisses it whenever it
  // appears, instead of a one-off isVisible() check that doesn't wait.
  await page.addLocatorHandler(page.getByRole('button', { name: 'Consent' }), async (button) => {
    await button.click()
  })

  await page.goto('https://www.automationexercise.com/')

  await page.getByRole('link', { name: 'Products' }).click()
  await expect(page.getByPlaceholder('Search Product')).toBeVisible()
  // The "Add to cart" buttons only work once the page's scripts have loaded.
  // Clicking earlier does nothing, which is why the "Added!" modal never showed.
  await page.waitForLoadState('load')

  await page.locator('div.productinfo a[data-product-id="1"]').click()
  await expect(page.getByRole('heading', { name: 'Added!' })).toBeVisible()
  await page.getByRole('button', { name: 'Continue Shopping' }).click()

  await page.locator('header').getByRole('link', { name: 'Cart' }).click()
  await page.getByText('Proceed To Checkout').click()

  await page.locator('#checkoutModal').getByRole('link', { name: 'Register / Login' }).click()
  await expect(page.getByRole('heading', { name: 'New User Signup!' })).toBeVisible()
})
