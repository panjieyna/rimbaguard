import { deleteCookie, getCookie, setCookie, type H3Event } from 'h3'
import { RECOVERY_COOKIE } from '../../shared/constants/auth'
import { getServerEnvironment } from './config'

/** Matches Supabase's default email link lifetime; the provider stays the authority on expiry. */
const RECOVERY_SECONDS = 3_600

function options() {
  return { httpOnly: true, secure: !getServerEnvironment().development, sameSite: 'lax' as const, path: '/' }
}

/** Keeps the emailed one-time token out of the page URL, browser history, referrers, and page scripts. */
export function setRecoveryToken(event: H3Event, tokenHash: string) {
  setCookie(event, RECOVERY_COOKIE, tokenHash, { ...options(), maxAge: RECOVERY_SECONDS })
}

export function readRecoveryToken(event: H3Event): string | undefined {
  const token = getCookie(event, RECOVERY_COOKIE)
  return token && token.length <= 2_048 ? token : undefined
}

export function clearRecoveryToken(event: H3Event) {
  deleteCookie(event, RECOVERY_COOKIE, options())
}
