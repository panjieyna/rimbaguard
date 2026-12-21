import { defineEventHandler } from 'h3'
import { forgotPasswordSchema } from '../../../shared/schemas/auth'
import { sendRecoveryEmail } from '../../services/password-recovery-service'
import { enforceAddressRateLimit, enforceRateLimit } from '../../utils/rate-limit'
import { validatedBody } from '../../utils/validation'

export default defineEventHandler(async (event) => {
  const input = await validatedBody(event, forgotPasswordSchema)
  await enforceAddressRateLimit(event, 'auth:forgot', 20, 3_600)
  await enforceRateLimit(event, 'auth:forgot:email', input.email, 3, 3_600)
  // Same answer, equally fast, whether or not the address has an account.
  event.waitUntil(sendRecoveryEmail(input.email))
  return { accepted: true as const }
})
