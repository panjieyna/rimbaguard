import { IncomingMessage, ServerResponse } from 'node:http'
import { Socket } from 'node:net'
import { createEvent, getResponseHeader, type H3Event } from 'h3'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  verifyOtp: vi.fn(), updateUser: vi.fn(), signOut: vi.fn(), resetPasswordForEmail: vi.fn(),
  createClient: vi.fn(), userDatabase: vi.fn(),
}))
vi.mock('@supabase/supabase-js', () => ({ createClient: mocks.createClient }))
vi.mock('../../server/utils/supabase', () => ({ getUserDatabase: mocks.userDatabase, getServiceDatabase: vi.fn() }))
vi.mock('../../server/utils/config', () => ({
  getServerEnvironment: () => ({ supabaseUrl: 'https://project.supabase.invalid', supabaseAnonKey: 'anon', appUrl: 'https://app.invalid', development: false }),
}))

import { RECOVERY_COOKIE } from '../../shared/constants/auth'
import { forgotPasswordSchema, resetPasswordSchema } from '../../shared/schemas/auth'
import callback from '../../server/routes/auth/callback.get'
import { resetPassword, sendRecoveryEmail } from '../../server/services/password-recovery-service'

const NEW_PASSWORD = 'hutan lestari 2026'

function eventFor(url: string, cookie?: string): H3Event {
  const request = new IncomingMessage(new Socket())
  request.url = url
  request.method = 'GET'
  if (cookie) request.headers.cookie = cookie
  return createEvent(request, new ServerResponse(request))
}
const withToken = () => eventFor('/api/auth/reset-password', `${RECOVERY_COOKIE}=one-time-token`)
const cookies = (event: H3Event) => [getResponseHeader(event, 'set-cookie') ?? []].flat().map(String)
const cleared = (event: H3Event) => cookies(event).some(value => value.startsWith(`${RECOVERY_COOKIE}=;`) && /max-age=0/i.test(value))

beforeEach(() => {
  vi.resetAllMocks()
  mocks.createClient.mockReturnValue({ auth: mocks })
  mocks.verifyOtp.mockResolvedValue({ data: { session: {}, user: {} }, error: null })
  mocks.updateUser.mockResolvedValue({ data: {}, error: null })
  mocks.signOut.mockResolvedValue({ error: null })
  mocks.resetPasswordForEmail.mockResolvedValue({ data: {}, error: null })
})

describe('password reset link', () => {
  it('stores the token in a protected cookie without spending it or signing anyone in', async () => {
    const event = eventFor('/auth/callback?token_hash=one-time-token&type=recovery&next=/admin/dashboard')
    await callback(event)
    expect(event.node.res.statusCode).toBe(303)
    expect(getResponseHeader(event, 'location')).toBe('/reset-password')
    expect(getResponseHeader(event, 'referrer-policy')).toBe('no-referrer')
    const [cookie] = cookies(event)
    expect(cookie).toMatch(new RegExp(`^${RECOVERY_COOKIE}=one-time-token;`))
    for (const attribute of [/HttpOnly/i, /Secure/i, /SameSite=Lax/i, /Max-Age=3600/i]) expect(cookie).toMatch(attribute)
    expect(mocks.userDatabase).not.toHaveBeenCalled()
    expect(mocks.verifyOtp).not.toHaveBeenCalled()
  })
  it.each(['/auth/callback?type=recovery', '/auth/callback?code=abc&type=recovery', '/auth/callback?token_hash=a&code=b&type=recovery'])('rejects an incomplete reset link %s', async (url) => {
    const event = eventFor(url)
    await callback(event)
    expect(getResponseHeader(event, 'location')).toBe('/login?error=confirmation_failed')
    expect(cookies(event)).toEqual([])
  })
})

describe('setting a new password', () => {
  it('changes the password with the emailed token and signs out every device', async () => {
    const event = withToken()
    await expect(resetPassword(event, NEW_PASSWORD)).resolves.toEqual({ success: true, allSessionsSignedOut: true })
    expect(mocks.verifyOtp).toHaveBeenCalledWith({ token_hash: 'one-time-token', type: 'recovery' })
    expect(mocks.updateUser).toHaveBeenCalledWith({ password: NEW_PASSWORD })
    expect(mocks.signOut).toHaveBeenCalledWith({ scope: 'global' })
    expect(cleared(event)).toBe(true)
  })
  it('refuses a signed-in session that has no emailed token', async () => {
    const event = eventFor('/api/auth/reset-password', 'sb-project-auth-token=session')
    await expect(resetPassword(event, NEW_PASSWORD)).rejects.toMatchObject({ statusCode: 410, statusMessage: 'RECOVERY_LINK_INVALID' })
    expect(mocks.createClient).not.toHaveBeenCalled()
  })
  it('discards an expired or used token without changing the password', async () => {
    mocks.verifyOtp.mockResolvedValue({ data: { session: null }, error: { code: 'otp_expired', status: 403 } })
    const event = withToken()
    await expect(resetPassword(event, NEW_PASSWORD)).rejects.toMatchObject({ statusCode: 410, statusMessage: 'RECOVERY_LINK_INVALID' })
    expect(mocks.updateUser).not.toHaveBeenCalled()
    expect(cleared(event)).toBe(true)
  })
  it.each([
    [{ status: 429 }, 429, 'AUTH_RATE_LIMITED'],
    [{ status: 500 }, 503, 'AUTH_UNAVAILABLE'],
    [{ name: 'AuthRetryableFetchError', status: 0 }, 503, 'AUTH_UNAVAILABLE'],
  ])('keeps the token for another try when the provider answers %o', async (error, statusCode, statusMessage) => {
    mocks.verifyOtp.mockResolvedValue({ data: { session: null }, error })
    const event = withToken()
    await expect(resetPassword(event, NEW_PASSWORD)).rejects.toMatchObject({ statusCode, statusMessage })
    expect(cookies(event)).toEqual([])
  })
  it('accepts the password the account already has', async () => {
    mocks.updateUser.mockResolvedValue({ data: {}, error: { code: 'same_password', status: 422 } })
    await expect(resetPassword(withToken(), NEW_PASSWORD)).resolves.toMatchObject({ success: true })
    expect(mocks.signOut).toHaveBeenCalledWith({ scope: 'global' })
  })
  it('asks for a new link when the token is spent but the password was refused', async () => {
    mocks.updateUser.mockResolvedValue({ data: {}, error: { code: 'weak_password', status: 422 } })
    await expect(resetPassword(withToken(), NEW_PASSWORD)).rejects.toMatchObject({ statusCode: 422, statusMessage: 'RECOVERY_RESTART_REQUIRED' })
    expect(mocks.signOut).toHaveBeenCalledWith({ scope: 'local' })
  })
})

describe('requesting a reset email', () => {
  it('points the email at the application callback', async () => {
    await sendRecoveryEmail('warga@example.org')
    expect(mocks.resetPasswordForEmail).toHaveBeenCalledWith('warga@example.org', { redirectTo: 'https://app.invalid/auth/callback' })
  })
  it('logs a delivery failure without the address and never throws', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    mocks.resetPasswordForEmail.mockResolvedValue({ data: null, error: { code: 'email_address_not_authorized', status: 400, message: 'warga@example.org refused' } })
    await expect(sendRecoveryEmail('warga@example.org')).resolves.toBeUndefined()
    mocks.resetPasswordForEmail.mockRejectedValue(new Error('warga@example.org unreachable'))
    await expect(sendRecoveryEmail('warga@example.org')).resolves.toBeUndefined()
    expect(warn).toHaveBeenCalledTimes(2)
    expect(JSON.stringify(warn.mock.calls)).not.toContain('warga@example.org')
    expect(warn.mock.calls[0]![0]).toContain('email_address_not_authorized')
    warn.mockRestore()
  })
  it('normalizes the address and keeps the registration password rules', () => {
    expect(forgotPasswordSchema.parse({ email: ' Warga@Example.org ' })).toEqual({ email: 'warga@example.org' })
    expect(forgotPasswordSchema.safeParse({ email: 'a@example.org', redirectTo: 'https://attacker.invalid' }).success).toBe(false)
    expect(resetPasswordSchema.safeParse({ newPassword: 'pendek' }).success).toBe(false)
    expect(resetPasswordSchema.safeParse({ newPassword: NEW_PASSWORD, email: 'a@example.org' }).success).toBe(false)
  })
})
