import { test, expect } from '@playwright/test'
import { loadEnv } from 'vite'
import { copy } from '../../src/copy/id'

const env = loadEnv('development', process.cwd(), 'VITE_SUPABASE_URL')
const supabaseUrl = process.env.VITE_SUPABASE_URL ?? env.VITE_SUPABASE_URL ?? 'http://localhost:54321'
const projectRef = new URL(supabaseUrl).hostname.split('.')[0]
const authStorageKeys = ['sb-localhost-auth-token', `sb-${projectRef}-auth-token`]

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
})

test('landing renders the hero headline', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: copy.landing.hero.headline })).toBeVisible()
})

test('landing avoids horizontal overflow at 360px and 200% zoom equivalent', async ({ page }) => {
  for (const width of [360, 180]) {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    await expect(page.getByRole('heading', { name: copy.landing.hero.headline })).toBeVisible()
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    )
    expect(hasHorizontalOverflow).toBe(false)
  }
})

test('primary action navigates to login', async ({ page }) => {
  await page.goto('/')
  await page
    .locator('#beranda')
    .getByRole('button', { name: copy.landing.hero.primaryAction })
    .click()
  await expect(page).toHaveURL('/login')
  await expect(page.getByRole('heading', { name: copy.auth.title })).toBeVisible()
})

test('logged-in user visiting landing lands on exams', async ({ page }) => {
  await page.addInitScript(
    ({ keys, session }) => {
      for (const key of keys) window.localStorage.setItem(key, JSON.stringify(session))
    },
    {
      keys: authStorageKeys,
      session: {
        access_token: 'e2e-access-token',
        refresh_token: 'e2e-refresh-token',
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        token_type: 'bearer',
        user: {
          id: 'e2e-user',
          email: 'guru@example.test',
          aud: 'authenticated',
          role: 'authenticated',
        },
      },
    },
  )
  await page.route('http://localhost:8080/v1/exams?limit=100&offset=0', async (route) => {
    await route.fulfill({ json: { exams: [], limit: 100, offset: 0 } })
  })

  await page.goto('/')
  await expect(page).toHaveURL('/exams')
  await expect(page.getByRole('heading', { name: copy.exams.title })).toBeVisible()
})

test('FAQ accordion toggles with keyboard', async ({ page }) => {
  await page.goto('/')
  const item = copy.landing.faq.items[0]
  const button = page.getByRole('button', { name: item.question })
  const panel = page.locator(`#faq-panel-${item.key}`)

  await button.focus()
  await expect(button).toBeFocused()
  await button.press('Enter')
  await expect(button).toHaveAttribute('aria-expanded', 'true')
  await expect(panel).toBeVisible()
  await expect(panel).toHaveText(item.answer)

  await button.press('Space')
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await expect(panel).toBeHidden()
})
