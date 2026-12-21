<script setup lang="ts">
import { RECOVERY_COOKIE } from '#shared/constants/auth'
import { resetPasswordSchema } from '#shared/schemas/auth'
import type { PasswordResetResponse } from '../../shared/types/domain'
import { getFieldErrors, readApiError } from '~/utils/api-error'
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Buat kata sandi baru — RimbaGuard', robots: 'noindex' })
// The emailed token sits in an HttpOnly cookie, so only the server can tell
// whether this visit came from a reset link. Only that yes/no reaches the page.
const hasLink = useState('recovery-link', () => import.meta.server && Boolean(useCookie(RECOVERY_COOKIE, { readonly: true }).value))
const form = reactive({ newPassword: '', confirmPassword: '' })
const fields = ref<Record<string, string[]>>({})
const message = ref('')
const pending = ref(false)
const done = ref(false)
const ready = ref(false)
onMounted(() => { ready.value = true })
async function submit() {
  message.value = ''
  const parsed = resetPasswordSchema.safeParse({ newPassword: form.newPassword })
  fields.value = parsed.success ? {} : getFieldErrors(parsed.error)
  if (form.confirmPassword !== form.newPassword) fields.value.confirmPassword = ['Ulangi kata sandi baru dengan tepat.']
  if (!parsed.success || Object.keys(fields.value).length) return
  pending.value = true
  try {
    await $fetch<PasswordResetResponse>('/api/auth/reset-password', { method: 'POST', body: parsed.data })
    done.value = true
    hasLink.value = false
    clearNuxtData('auth-session')
  }
  catch (error) {
    const failure = readApiError(error, 'Kata sandi belum dapat diganti. Periksa koneksi lalu coba kembali.')
    message.value = failure.message
    fields.value = failure.fields
    if (failure.code === 'RECOVERY_LINK_INVALID' || failure.code === 'RECOVERY_RESTART_REQUIRED') hasLink.value = false
  }
  finally {
    pending.value = false
    if (!hasLink.value) form.newPassword = form.confirmPassword = ''
  }
}
</script>

<template>
  <section aria-labelledby="reset-title">
      <p class="eyebrow">Pulihkan akses akun</p>
      <h1 id="reset-title" class="mt-3 text-[2rem] leading-tight font-semibold tracking-[-0.025em] text-forest-900 sm:text-[2.25rem]">Buat kata sandi baru.</h1>
      <div v-if="done" class="notice mt-8" role="status">
        <h2 class="text-lg font-semibold text-forest-900">Kata sandi berhasil diganti</h2>
        <p class="mt-2">Demi keamanan, akun Anda dikeluarkan dari semua perangkat. Silakan masuk dengan kata sandi baru.</p>
        <NuxtLink to="/login" class="button-primary mt-5 min-h-13 w-full font-semibold">Masuk</NuxtLink>
      </div>
      <div v-else-if="!hasLink" class="notice mt-8" :role="message ? 'alert' : undefined">
        <h2 class="text-lg font-semibold text-forest-900">Perlu tautan baru</h2>
        <p class="mt-2">{{ message || 'Halaman ini hanya dapat dibuka dari tautan di email atur ulang kata sandi yang masih berlaku.' }}</p>
        <NuxtLink to="/forgot-password" class="button-primary mt-5 min-h-13 w-full font-semibold">Minta tautan baru</NuxtLink>
      </div>
      <template v-else>
        <p class="mt-4 text-base leading-7 text-charcoal/80">Setelah disimpan, akun Anda dikeluarkan dari semua perangkat dan Anda masuk kembali dengan kata sandi ini.</p>
        <form class="mt-8 space-y-5" novalidate :aria-busy="pending || !ready" @submit.prevent="submit">
          <div><label for="newPassword" class="form-label">Kata sandi baru</label><UiPasswordInput id="newPassword" v-model="form.newPassword" autocomplete="new-password" :minlength="12" :maxlength="128" :invalid="Boolean(fields.newPassword)" :described-by="fields.newPassword ? 'password-hint password-error' : 'password-hint'" /><p id="password-hint" class="form-hint">Gunakan minimal 12 karakter.</p><p v-if="fields.newPassword" id="password-error" class="form-error">{{ fields.newPassword[0] }}</p></div>
          <div><label for="confirmPassword" class="form-label">Ulangi kata sandi baru</label><UiPasswordInput id="confirmPassword" v-model="form.confirmPassword" autocomplete="new-password" :maxlength="128" :invalid="Boolean(fields.confirmPassword)" :described-by="fields.confirmPassword ? 'confirm-error' : undefined" /><p v-if="fields.confirmPassword" id="confirm-error" class="form-error">{{ fields.confirmPassword[0] }}</p></div>
          <p v-if="message" role="alert" class="form-error">{{ message }}</p>
          <button type="submit" class="button-primary min-h-13 w-full font-semibold" :disabled="pending || !ready">{{ pending ? 'Menyimpan…' : 'Simpan kata sandi' }}</button>
        </form>
      </template>
      <p v-if="!done" class="mt-7 border-t border-line pt-6 text-base leading-7 text-charcoal/80">Sudah ingat kata sandinya? <NuxtLink to="/login" class="text-link inline-flex min-h-11 items-center">Masuk</NuxtLink></p>
  </section>
</template>
