<script setup lang="ts">
import { forgotPasswordSchema } from '#shared/schemas/auth'
import { getFieldErrors, readApiError } from '~/utils/api-error'
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Lupa kata sandi — RimbaGuard', robots: 'noindex' })
const form = reactive({ email: '' })
const fields = ref<Record<string, string[]>>({})
const message = ref('')
const pending = ref(false)
const requested = ref(false)
const ready = ref(false)
onMounted(() => { ready.value = true })
async function submit() {
  message.value = ''
  const parsed = forgotPasswordSchema.safeParse(form)
  fields.value = parsed.success ? {} : getFieldErrors(parsed.error)
  if (!parsed.success) return
  pending.value = true
  try {
    await $fetch('/api/auth/forgot-password', { method: 'POST', body: parsed.data })
    requested.value = true
  }
  catch (error) { const failure = readApiError(error); message.value = failure.message; fields.value = failure.fields }
  finally { pending.value = false }
}
</script>

<template>
  <section aria-labelledby="forgot-title">
      <p class="eyebrow">Pulihkan akses akun</p>
      <h1 id="forgot-title" class="mt-3 text-[2rem] leading-tight font-semibold tracking-[-0.025em] text-forest-900 sm:text-[2.25rem]">Lupa kata sandi?</h1>
      <p class="mt-4 text-base leading-7 text-charcoal/80">Masukkan email akun Anda. Kami akan mengirim tautan untuk membuat kata sandi baru.</p>
      <div v-if="requested" class="notice mt-8" role="status">
        <!-- The same text for every address, so it never reveals who has an account. -->
        <h2 class="text-lg font-semibold text-forest-900">Periksa email Anda</h2>
        <p class="mt-2">Jika email tersebut memiliki akun, tautannya akan tiba dalam beberapa menit dan berlaku selama 1 jam. Jika belum terlihat, buka folder Spam dan cari pengirim RimbaGuard.</p>
        <button type="button" class="text-link mt-4 inline-flex min-h-11 items-center" @click="requested = false">Kirim ulang atau ganti email</button>
      </div>
      <form v-else class="mt-8 space-y-5" novalidate :aria-busy="pending || !ready" @submit.prevent="submit">
        <div><label for="email" class="form-label">Email</label><input id="email" v-model="form.email" class="form-input min-h-13" type="email" autocomplete="email" inputmode="email" required :aria-invalid="Boolean(fields.email)" :aria-describedby="fields.email ? 'email-error' : undefined"><p v-if="fields.email" id="email-error" class="form-error">{{ fields.email[0] }}</p></div>
        <p v-if="message" role="alert" class="form-error">{{ message }}</p>
        <button type="submit" class="button-primary min-h-13 w-full font-semibold" :disabled="pending || !ready">{{ pending ? 'Mengirim…' : 'Kirim tautan' }}</button>
      </form>
      <p class="mt-7 border-t border-line pt-6 text-base leading-7 text-charcoal/80">Sudah ingat kata sandinya? <NuxtLink to="/login" class="text-link inline-flex min-h-11 items-center">Masuk</NuxtLink></p>
  </section>
</template>
