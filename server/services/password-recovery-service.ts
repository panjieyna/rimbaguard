import { createClient } from '@supabase/supabase-js'
import type { H3Event } from 'h3'
import type { Database } from '../../shared/types/database'
import type { PasswordResetResponse } from '../../shared/types/domain'
import { getServerEnvironment } from '../utils/config'
import { clearRecoveryToken, readRecoveryToken } from '../utils/recovery-token'
import { apiError, databaseUnavailable } from '../utils/response'
import { createServiceFetch } from '../utils/service-fetch'

interface ProviderFailure { name?: string; status?: number; code?: string }

const linkInvalid = () => apiError(410, 'RECOVERY_LINK_INVALID', 'Tautan ini tidak valid, sudah dipakai, atau sudah kedaluwarsa. Minta tautan baru untuk melanjutkan.')
const restartRequired = (statusCode: number, message: string) => apiError(statusCode, 'RECOVERY_RESTART_REQUIRED', message)

function isUnavailable(error: ProviderFailure) {
  return error.name === 'AuthRetryableFetchError' || !error.status || error.status >= 500
}

/** Recovery never touches the session cookies of whoever is signed in on this browser. */
function recoveryClient() {
  const environment = getServerEnvironment()
  if (!environment.supabaseUrl || !environment.supabaseAnonKey) throw databaseUnavailable()
  return createClient<Database>(environment.supabaseUrl, environment.supabaseAnonKey, {
    global: { fetch: createServiceFetch() },
    // PKCE keeps session tokens out of the link even if the email template
    // still uses Supabase's default confirmation URL.
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, flowType: 'pkce' },
  })
}

/**
 * Only registered addresses reach the mailer, so its errors and its delay would
 * both reveal which addresses have accounts. The caller answers without waiting,
 * and the outcome goes to the server log only, never with the address.
 */
export async function sendRecoveryEmail(email: string): Promise<void> {
  try {
    const { error } = await recoveryClient().auth.resetPasswordForEmail(email, {
      redirectTo: new URL('/auth/callback', getServerEnvironment().appUrl).href,
    })
    if (error) console.warn(`[RimbaGuard] Email atur ulang kata sandi tidak terkirim (${error.code ?? error.name ?? 'unknown'}, status ${error.status ?? '-'}). Periksa SMTP dan batas email di Supabase.`)
  }
  catch {
    console.warn('[RimbaGuard] Email atur ulang kata sandi tidak terkirim: layanan autentikasi tidak dapat dihubungi.')
  }
}

/** The one-time token from the email is the proof of ownership; an existing session is not. */
export async function resetPassword(event: H3Event, newPassword: string): Promise<PasswordResetResponse> {
  const tokenHash = readRecoveryToken(event)
  if (!tokenHash) throw linkInvalid()
  const client = recoveryClient()
  const proof = await client.auth.verifyOtp({ token_hash: tokenHash, type: 'recovery' })
  if (proof.error || !proof.data.session) {
    const failure = (proof.error ?? { status: 400 }) as ProviderFailure
    // The token is still unspent in these two cases, so the same link can be retried.
    if (failure.status === 429) throw apiError(429, 'AUTH_RATE_LIMITED', 'Terlalu banyak percobaan. Tunggu beberapa saat lalu coba lagi.')
    if (isUnavailable(failure)) throw apiError(503, 'AUTH_UNAVAILABLE', 'Layanan autentikasi belum dapat dihubungi. Silakan coba kembali.')
    clearRecoveryToken(event)
    throw linkInvalid()
  }
  clearRecoveryToken(event)

  const { error } = await client.auth.updateUser({ password: newPassword })
  // "Same password" means the account already has the password just typed, which
  // is what this person asked for.
  if (error && error.code !== 'same_password') {
    await client.auth.signOut({ scope: 'local' }).catch(() => undefined)
    if (error.code === 'weak_password') throw restartRequired(422, 'Kata sandi belum memenuhi persyaratan keamanan layanan. Minta tautan baru, lalu gunakan kata sandi yang lebih kuat.')
    throw restartRequired(503, 'Kata sandi belum berhasil diganti. Minta tautan baru, lalu coba kembali.')
  }
  // Whoever knew the old password is signed out everywhere, including here.
  const everywhere = await client.auth.signOut({ scope: 'global' }).catch(() => ({ error: new Error('sign_out_failed') }))
  return { success: true, allSessionsSignedOut: !everywhere.error }
}
