import { expect, test, type Page } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'
import { existsSync } from 'node:fs'

// The browser checks simulate API answers, so no email is requested and no
// account changes. The last test spends a real token on the simulation account.
const configured = Boolean(process.env.E2E_EMAIL && process.env.E2E_PASSWORD && process.env.RIMBAGUARD_TEST_USER_ID)
test.use({ trace: 'off', screenshot: 'off' })

const LINK = '/auth/callback?token_hash=browser-test-token&type=recovery'
const PASSWORD = 'contoh sandi hutan'

async function fail(page: Page, status: number, code: string, message: string) {
  await page.route('**/api/auth/reset-password', route => route.fulfill({
    status, contentType: 'application/json', body: JSON.stringify({ data: { error: { code, message } } }),
  }))
}

test('login leads to the reset request, which answers the same for any address', async ({ page }) => {
  let submitted: unknown
  await page.route('**/api/auth/forgot-password', async (route) => {
    submitted = route.request().postDataJSON()
    await route.fulfill({ json: { accepted: true } })
  })
  await page.goto('/login')
  await page.getByRole('link', { name: 'Lupa kata sandi?', exact: true }).click()
  await expect(page).toHaveURL('/forgot-password')
  const send = page.getByRole('button', { name: 'Kirim tautan', exact: true })
  await expect(send).toBeEnabled()

  await page.getByLabel('Email', { exact: true }).fill('bukan-email')
  await send.click()
  await expect(page.getByText('Masukkan alamat email yang valid.')).toBeVisible()
  expect(submitted).toBeUndefined()

  await page.getByLabel('Email', { exact: true }).fill('Warga@Example.org')
  await send.click()
  await expect(page.getByRole('main').getByRole('status')).toContainText('Jika email tersebut memiliki akun')
  expect(submitted).toEqual({ email: 'warga@example.org' })

  await page.getByRole('button', { name: 'Kirim ulang atau ganti email' }).click()
  await expect(send).toBeVisible()
})

test('a reset link opens the form with the token kept away from the page', async ({ page, context }) => {
  await page.goto(LINK)
  await expect(page).toHaveURL('/reset-password')
  await expect(page.getByRole('button', { name: 'Simpan kata sandi' })).toBeEnabled()
  expect(await page.content()).not.toContain('browser-test-token')
  expect(await page.evaluate(() => document.cookie)).not.toContain('browser-test-token')
  const cookie = (await context.cookies()).find(item => item.name === 'rimbaguard-recovery')
  expect(cookie).toMatchObject({ httpOnly: true, sameSite: 'Lax' })
  expect((await context.cookies()).some(item => /^sb-.+-auth-token/.test(item.name))).toBe(false)
})

test('the new password must be long enough and typed twice', async ({ page }) => {
  let requests = 0
  await page.route('**/api/auth/reset-password', async (route) => { requests++; await route.fulfill({ json: { success: true, allSessionsSignedOut: true } }) })
  await page.goto(LINK)
  const save = page.getByRole('button', { name: 'Simpan kata sandi' })
  await expect(save).toBeEnabled()
  const first = page.getByLabel('Kata sandi baru', { exact: true })
  const second = page.getByLabel('Ulangi kata sandi baru', { exact: true })

  await first.fill('pendek')
  await second.fill('pendek')
  await save.click()
  await expect(page.getByText('Kata sandi minimal 12 karakter.')).toBeVisible()
  await first.fill(PASSWORD)
  await save.click()
  await expect(page.getByText('Ulangi kata sandi baru dengan tepat.')).toBeVisible()
  expect(requests).toBe(0)

  await second.fill(PASSWORD)
  await save.click()
  await expect(page.getByRole('main').getByRole('status')).toContainText('Kata sandi berhasil diganti')
  expect(requests).toBe(1)
  await page.getByRole('main').getByRole('link', { name: 'Masuk', exact: true }).click()
  await expect(page).toHaveURL('/login')
})

test('an unusable link offers a new one, while an outage keeps the form', async ({ page }) => {
  await page.goto('/reset-password')
  await expect(page.getByRole('heading', { name: 'Perlu tautan baru' })).toBeVisible()

  await page.goto(LINK)
  const save = page.getByRole('button', { name: 'Simpan kata sandi' })
  await expect(save).toBeEnabled()
  await page.getByLabel('Kata sandi baru', { exact: true }).fill(PASSWORD)
  await page.getByLabel('Ulangi kata sandi baru', { exact: true }).fill(PASSWORD)
  await fail(page, 503, 'AUTH_UNAVAILABLE', 'Layanan autentikasi belum dapat dihubungi. Silakan coba kembali.')
  await save.click()
  await expect(page.getByRole('main').getByRole('alert')).toContainText('belum dapat dihubungi')
  await expect(save).toBeEnabled()

  await page.unroute('**/api/auth/reset-password')
  await fail(page, 410, 'RECOVERY_LINK_INVALID', 'Tautan ini tidak valid, sudah dipakai, atau sudah kedaluwarsa.')
  await save.click()
  await expect(page.getByRole('main').getByRole('alert')).toContainText('Tautan ini tidak valid')
  await page.getByRole('link', { name: 'Minta tautan baru' }).click()
  await expect(page).toHaveURL('/forgot-password')
})

test('a real one-time token resets the simulation account once', async ({ baseURL }) => {
  test.skip(!configured, 'Requires the existing dedicated simulation account in ignored .env.e2e.')
  test.setTimeout(60_000)
  if (existsSync('.env')) process.loadEnvFile('.env')
  const app = new URL(baseURL || 'http://localhost:3000')
  expect(app.hostname === 'localhost' && app.protocol === 'http:').toBe(true)
  const post = (path: string, body: unknown, cookie = '') => fetch(new URL(path, app), {
    method: 'POST', headers: { origin: app.origin, 'content-type': 'application/json', cookie }, body: JSON.stringify(body),
  })

  // generateLink creates the link only; it sends no email. Failures below
  // compare booleans so that no token or credential reaches the test report.
  const admin = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } })
  const link = await admin.auth.admin.generateLink({ type: 'recovery', email: process.env.E2E_EMAIL! })
  expect(link.data.user?.id === process.env.RIMBAGUARD_TEST_USER_ID).toBe(true)

  const callback = new URL('/auth/callback', app)
  callback.searchParams.set('token_hash', link.data.properties!.hashed_token)
  callback.searchParams.set('type', 'recovery')
  const opened = await fetch(callback, { redirect: 'manual' })
  expect(opened.headers.get('location') === '/reset-password').toBe(true)
  const cookie = opened.headers.getSetCookie().map(value => value.split(';', 1)[0]).join('; ')

  // A refused password leaves the token usable. The account keeps its password.
  expect((await post('/api/auth/reset-password', { newPassword: 'pendek' }, cookie)).status).toBe(422)
  const reset = await post('/api/auth/reset-password', { newPassword: process.env.E2E_PASSWORD }, cookie)
  expect(reset.status).toBe(200)
  expect(await reset.json()).toEqual({ success: true, allSessionsSignedOut: true })
  expect(reset.headers.getSetCookie().some(value => /^rimbaguard-recovery=;/.test(value))).toBe(true)
  expect((await post('/api/auth/reset-password', { newPassword: process.env.E2E_PASSWORD }, cookie)).status).toBe(410)

  const login = await post('/api/auth/login', { email: process.env.E2E_EMAIL, password: process.env.E2E_PASSWORD })
  expect(login.status).toBe(200)
  const session = login.headers.getSetCookie().map(value => value.split(';', 1)[0]).join('; ')
  expect((await post('/api/auth/logout', {}, session)).ok).toBe(true)
})
