import { defineEventHandler } from 'h3'
import type { PasswordResetResponse } from '../../../shared/types/domain'
import { resetPasswordSchema } from '../../../shared/schemas/auth'
import { resetPassword } from '../../services/password-recovery-service'
import { enforceAddressRateLimit } from '../../utils/rate-limit'
import { validatedBody } from '../../utils/validation'

export default defineEventHandler(async (event): Promise<PasswordResetResponse> => {
  // Validate first: a password the form can still fix must not spend the token.
  const input = await validatedBody(event, resetPasswordSchema)
  await enforceAddressRateLimit(event, 'auth:reset', 20, 900)
  return resetPassword(event, input.newPassword)
})
