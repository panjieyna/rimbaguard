<script setup lang="ts">
import type { ReportDetail, ReportReview } from '../../../shared/types/report-api'
import type { ThreatCategory } from '../../../shared/types/domain'
import { THREAT_CATEGORIES, THREAT_CATEGORY_LABELS } from '#shared/constants/domain'
import { REPORTER_NOTE_STATUSES, STATUS_ACTION_LABELS, type AdminTargetStatus } from '#shared/constants/workflow'
import { readApiError } from '~/utils/api-error'
import { formatReportDate } from '~/utils/dates'
import type { AdminIconName } from '~/types/admin-ui'

// The page reloads the report after every action; actions stay disabled until
// the fresh revision arrives, so a follow-up action never uses a stale revision.
const props = defineProps<{ report: ReportDetail; review: ReportReview; refreshReport: () => Promise<unknown> }>()
const id = useId()
const ready = ref(false)
const statusChoices = ref<HTMLElement>()
onMounted(() => { ready.value = true })

type Action = 'status' | 'publish' | 'withdraw' | 'category' | 'note'
const busy = ref<Action | null>(null)
const success = ref<{ action: Action; message: string } | null>(null)
const failure = ref<{ action: Action; message: string; fields: Record<string, string[]> } | null>(null)

const selectedStatus = ref<AdminTargetStatus | null>(null)
const statusNote = ref('')
const publicSummary = ref('')
const withdrawalNote = ref('')
const category = ref<ThreatCategory | ''>('')
const categoryNote = ref('')
const internalNote = ref('')
watch(() => [props.report.revision, props.review.publicSummary, props.review.officerCategory] as const, () => {
  publicSummary.value = props.review.publicSummary ?? ''
  category.value = props.review.officerCategory ?? ''
}, { immediate: true })

const noteForReporter = computed(() => selectedStatus.value !== null && REPORTER_NOTE_STATUSES.includes(selectedStatus.value))
const isPublished = computed(() => props.report.isPublic)
const statusOrder: AdminTargetStatus[] = ['verified', 'in_progress', 'resolved', 'needs_more_information', 'rejected']
const statusIcons: Record<AdminTargetStatus, AdminIconName> = {
  verified: 'check', in_progress: 'arrow-right', resolved: 'check', needs_more_information: 'mail', rejected: 'alert',
}
const availableStatuses = computed(() => statusOrder.filter(status => props.review.allowedTransitions.includes(status)))
const publicationRestriction = computed(() => {
  if (props.review.publication === 'simulation') return 'Data simulasi tidak dapat dipublikasikan ke peta publik.'
  if (props.review.publication === 'status' && !isPublished.value) return 'Publikasi tersedia setelah laporan diverifikasi.'
  return ''
})

async function run(action: Action, request: () => Promise<unknown>, message: string, reset: () => void) {
  if (busy.value) return
  busy.value = action
  success.value = null
  failure.value = null
  try {
    await request()
  }
  catch (error) {
    const result = readApiError(error, 'Tindakan belum berhasil. Laporan tidak berubah; silakan coba lagi.')
    failure.value = { action, message: result.message, fields: result.fields }
    // Conflicts mean someone else changed the report: show the latest state.
    if (result.code === 'REPORT_CONFLICT' || result.code === 'REPORT_NOT_PUBLIC') await reload()
    busy.value = null
    return
  }
  reset()
  await reload()
  success.value = { action, message }
  busy.value = null
}

async function reload() {
  try { await props.refreshReport() }
  catch { failure.value = { action: busy.value ?? 'status', message: 'Tindakan tersimpan, tetapi laporan belum dapat dimuat ulang. Muat ulang halaman.', fields: {} } }
}

function chooseStatus(status: AdminTargetStatus) {
  if (selectedStatus.value === status) return
  selectedStatus.value = status
  statusNote.value = ''
  failure.value = null
  if (success.value?.action === 'status') success.value = null
}

function cancelStatus() {
  const selected = selectedStatus.value
  selectedStatus.value = null
  statusNote.value = ''
  if (failure.value?.action === 'status') failure.value = null
  if (selected) statusChoices.value?.querySelector<HTMLButtonElement>(`[data-status="${selected}"]`)?.focus()
}

function submitStatus() {
  const status = selectedStatus.value
  if (!status || !props.review.allowedTransitions.includes(status)) return
  void run('status', () => $fetch<void>(`/api/admin/reports/${props.report.id}/status`, {
    method: 'PATCH', body: { expectedRevision: props.report.revision, status, note: statusNote.value || undefined },
  }), `Status diperbarui: ${STATUS_ACTION_LABELS[status].toLowerCase()} berhasil.`, () => { selectedStatus.value = null; statusNote.value = '' })
}
function submitPublication() {
  void run('publish', () => $fetch<void>(`/api/admin/reports/${props.report.id}/publication`, {
    method: 'PUT', body: { expectedRevision: props.report.revision, publicSummary: publicSummary.value },
  }), isPublished.value ? 'Ringkasan publik diperbarui.' : 'Ringkasan dipublikasikan ke peta publik.', () => {})
}
function submitWithdrawal() {
  void run('withdraw', () => $fetch<void>(`/api/admin/reports/${props.report.id}/publication`, {
    method: 'DELETE', body: { expectedRevision: props.report.revision, note: withdrawalNote.value },
  }), 'Publikasi ditarik dari peta publik.', () => { withdrawalNote.value = '' })
}
function submitCategory() {
  void run('category', () => $fetch<void>(`/api/admin/reports/${props.report.id}/category`, {
    method: 'PATCH', body: { expectedRevision: props.report.revision, category: category.value || null, note: categoryNote.value || undefined },
  }), 'Kategori petugas disimpan. Skor prioritas dihitung ulang.', () => { categoryNote.value = '' })
}
function submitNote() {
  void run('note', () => $fetch<void>(`/api/admin/reports/${props.report.id}/notes`, {
    method: 'POST', body: { note: internalNote.value },
  }), 'Catatan internal disimpan.', () => { internalNote.value = '' })
}
const fieldError = (action: Action, field: string) => failure.value?.action === action ? failure.value.fields[field]?.[0] : undefined
</script>

<template>
  <div class="review-workspace" role="region" aria-label="Tinjauan laporan">
    <section id="verifikasi-laporan" class="admin-panel review-decision" aria-labelledby="status-actions" tabindex="-1">
      <div class="review-heading">
        <span class="review-icon"><AdminIcon name="shield" class="size-5" /></span>
        <div>
          <h2 id="status-actions">Verifikasi dan penanganan</h2>
          <a href="#bukti-laporan" class="review-evidence"><AdminIcon name="eye" class="size-4" />Lihat bukti laporan<AdminIcon name="chevron-down" class="size-3.5" /></a>
        </div>
      </div>
      <p v-if="!availableStatuses.length" class="review-status-note">
        {{ report.status === 'pending_analysis' ? 'Tunggu hasil analisis AI, atau minta analisis ulang. Tinjauan manual tersedia setelah analisis selesai atau gagal.'
          : report.status === 'needs_more_information' ? 'Menunggu pelapor melengkapi informasi. Laporan akan kembali dianalisis setelah diperbaiki.'
            : 'Status ini sudah final. Tidak ada perubahan status lanjutan.' }}
      </p>
      <div v-else ref="statusChoices" class="review-choices">
        <button
          v-for="(status, index) in availableStatuses"
          :key="status"
          type="button"
          :data-status="status"
          :class="{
            'button-primary': selectedStatus === status || (selectedStatus === null && index === 0),
            'button-secondary': selectedStatus !== status && (selectedStatus !== null || index !== 0),
            'review-reject': status === 'rejected',
          }"
          :aria-label="STATUS_ACTION_LABELS[status]"
          :aria-pressed="selectedStatus === status"
          :disabled="!ready || Boolean(busy)"
          @click="chooseStatus(status)"
        >
          <AdminIcon :name="statusIcons[status]" class="size-4" />
          <span :class="{ 'review-label-full': status === 'needs_more_information' }">{{ STATUS_ACTION_LABELS[status] }}</span>
          <span v-if="status === 'needs_more_information'" class="review-label-short">Minta informasi</span>
        </button>
      </div>
      <form v-if="selectedStatus && review.allowedTransitions.includes(selectedStatus)" class="review-form" @submit.prevent="submitStatus">
        <label :for="`${id}-status-note`" class="form-label">{{ noteForReporter ? 'Alasan atau permintaan untuk pelapor' : 'Catatan petugas (opsional)' }}</label>
        <textarea :id="`${id}-status-note`" v-model="statusNote" class="form-input min-h-24" maxlength="2000" :minlength="noteForReporter ? 5 : undefined" :required="noteForReporter" :aria-invalid="Boolean(fieldError('status', 'note'))" :aria-describedby="`${id}-status-hint`" />
        <p :id="`${id}-status-hint`" class="form-hint">{{ noteForReporter ? 'Catatan ini terlihat oleh pelapor. Minimal 5 karakter; jangan memuat data internal.' : 'Catatan ini hanya terlihat oleh petugas.' }}</p>
        <p v-if="fieldError('status', 'note')" class="form-error">{{ fieldError('status', 'note') }}</p>
        <div class="review-confirm">
          <button type="submit" class="button-primary" :class="{ 'review-reject': selectedStatus === 'rejected' }" :disabled="Boolean(busy)">{{ busy === 'status' ? 'Menyimpan…' : `Konfirmasi: ${STATUS_ACTION_LABELS[selectedStatus]}` }}</button>
          <button type="button" class="button-secondary" :disabled="Boolean(busy)" @click="cancelStatus">Batal</button>
        </div>
      </form>
      <p v-if="success?.action === 'status'" role="status" class="notice mt-3">{{ success.message }}</p>
      <p v-if="failure?.action === 'status'" role="alert" class="form-error">{{ failure.message }}</p>
    </section>

    <slot name="evidence" />

    <section aria-labelledby="review-tools">
      <h2 id="review-tools" class="admin-section-title mb-3">Pengelolaan laporan</h2>
      <div class="admin-panel review-tool-list">
        <div v-if="publicationRestriction" class="review-tool-row">
          <AdminIcon name="map" class="review-tool-icon" />
          <div><h3>Publikasi peta publik</h3><p class="admin-muted">{{ publicationRestriction }}</p></div>
        </div>
        <details v-else :name="`${id}-review-tools`" class="review-tool">
          <summary class="review-tool-row">
            <AdminIcon name="map" class="review-tool-icon" /><span>Publikasi peta publik</span><AdminIcon name="chevron-down" class="review-tool-chevron size-4" />
          </summary>
          <div class="review-tool-body">
            <p class="admin-muted">{{ isPublished ? `Dipublikasikan sejak ${formatReportDate(review.publishedAt!)}.` : 'Belum dipublikasikan.' }} Publik hanya melihat ringkasan ini, kategori, status, waktu, dan koordinat yang dibulatkan sekitar 1 km.</p>
            <form class="review-tool-form" @submit.prevent="submitPublication">
              <label :for="`${id}-summary`" class="form-label">Ringkasan publik</label>
              <textarea :id="`${id}-summary`" v-model="publicSummary" class="form-input min-h-28" minlength="10" maxlength="500" required :aria-invalid="Boolean(fieldError('publish', 'publicSummary'))" :aria-describedby="`${id}-summary-hint`" />
              <p :id="`${id}-summary-hint`" class="form-hint">10–500 karakter. Jangan sertakan identitas pelapor, koordinat persis, atau catatan internal. {{ publicSummary.trim().length }}/500</p>
              <p v-if="fieldError('publish', 'publicSummary')" class="form-error">{{ fieldError('publish', 'publicSummary') }}</p>
              <div class="review-tool-footer"><button type="submit" class="button-primary" :disabled="Boolean(busy)">{{ busy === 'publish' ? 'Menyimpan…' : isPublished ? 'Perbarui ringkasan publik' : 'Publikasikan ke peta publik' }}</button></div>
            </form>
            <p v-if="failure?.action === 'publish'" role="alert" class="form-error">{{ failure.message }}</p>
            <form v-if="isPublished" class="review-tool-form border-t border-line pt-4" @submit.prevent="submitWithdrawal">
              <label :for="`${id}-withdraw`" class="form-label">Alasan menarik publikasi</label>
              <textarea :id="`${id}-withdraw`" v-model="withdrawalNote" class="form-input min-h-20" minlength="5" maxlength="2000" required :aria-invalid="Boolean(fieldError('withdraw', 'note'))" />
              <p class="form-hint">Hanya terlihat oleh petugas. Ringkasan disimpan sebagai draf.</p>
              <div class="review-tool-footer"><button type="submit" class="button-secondary review-reject" :disabled="Boolean(busy)">{{ busy === 'withdraw' ? 'Menarik…' : 'Tarik dari peta publik' }}</button></div>
              <p v-if="failure?.action === 'withdraw'" role="alert" class="form-error">{{ failure.message }}</p>
            </form>
          </div>
        </details>
        <p v-if="success?.action === 'publish' || success?.action === 'withdraw'" role="status" class="review-tool-feedback">{{ success.message }}</p>

        <details :name="`${id}-review-tools`" class="review-tool">
          <summary class="review-tool-row">
            <AdminIcon name="filter" class="review-tool-icon" /><span>Kategori petugas</span><AdminIcon name="chevron-down" class="review-tool-chevron size-4" />
          </summary>
          <div class="review-tool-body">
            <p class="admin-muted">Kategori dari pelapor adalah {{ THREAT_CATEGORY_LABELS[report.category] }}. Koreksi petugas menggantikan kategori AI dan pelapor dalam skor prioritas.</p>
            <form class="review-tool-form" @submit.prevent="submitCategory">
              <div class="review-category-fields">
                <div><label :for="`${id}-category`" class="form-label">Kategori menurut petugas</label><select :id="`${id}-category`" v-model="category" class="form-input"><option value="">Tanpa koreksi (AI/pelapor)</option><option v-for="item in THREAT_CATEGORIES" :key="item" :value="item">{{ THREAT_CATEGORY_LABELS[item] }}</option></select></div>
                <div><label :for="`${id}-category-note`" class="form-label">Alasan (opsional)</label><input :id="`${id}-category-note`" v-model="categoryNote" class="form-input" maxlength="1800"></div>
              </div>
              <div class="review-tool-footer"><button type="submit" class="button-primary" :disabled="Boolean(busy) || (category || null) === review.officerCategory">{{ busy === 'category' ? 'Menyimpan…' : 'Simpan kategori' }}</button></div>
              <p v-if="failure?.action === 'category'" role="alert" class="form-error">{{ failure.message }}</p>
            </form>
          </div>
        </details>
        <p v-if="success?.action === 'category'" role="status" class="review-tool-feedback">{{ success.message }}</p>

        <details :name="`${id}-review-tools`" class="review-tool">
          <summary class="review-tool-row">
            <AdminIcon name="lock" class="review-tool-icon" /><span>Catatan internal</span><AdminIcon name="chevron-down" class="review-tool-chevron size-4" />
          </summary>
          <div class="review-tool-body">
            <form @submit.prevent="submitNote">
              <label :for="`${id}-note`" class="form-label">Catatan untuk sesama petugas</label>
              <textarea :id="`${id}-note`" v-model="internalNote" class="form-input min-h-20" minlength="5" maxlength="2000" required :aria-invalid="Boolean(fieldError('note', 'note'))" />
              <p class="form-hint">Hanya terlihat oleh petugas.</p>
              <p v-if="fieldError('note', 'note')" class="form-error">{{ fieldError('note', 'note') }}</p>
              <div class="review-tool-footer"><button type="submit" class="button-primary" :disabled="Boolean(busy)">{{ busy === 'note' ? 'Menyimpan…' : 'Tambah catatan' }}</button></div>
              <p v-if="failure?.action === 'note'" role="alert" class="form-error">{{ failure.message }}</p>
            </form>
          </div>
        </details>
        <p v-if="success?.action === 'note'" role="status" class="review-tool-feedback">{{ success.message }}</p>
      </div>
    </section>

    <slot name="audit" />
  </div>
</template>

<style scoped>
.review-workspace { display: grid; min-width: 0; gap: var(--admin-gap); container: review / inline-size; }
.review-decision {
  display: grid;
  gap: 0.75rem 1rem;
  align-items: center;
  padding: clamp(0.875rem, 1.4vw, 1.125rem);
  border-color: #a8c8b4;
  background: #f7fbf7;
  scroll-margin-top: 5.5rem;
}
.review-heading { display: flex; align-items: center; gap: 0.625rem; min-width: 0; }
.review-heading h2 { color: #173d32; font-size: clamp(1.25rem, 2.5vw, 1.625rem); font-weight: 680; line-height: 1.25; letter-spacing: -0.025em; }
.review-icon { display: none; place-items: center; flex: 0 0 2.5rem; height: 2.5rem; border-radius: 0.625rem; color: #285c48; background: #e0eee3; }
.review-evidence { display: inline-flex; align-items: center; gap: 0.375rem; min-height: 2.75rem; color: #285c48; font-size: 0.875rem; font-weight: 620; }
.review-evidence:hover { text-decoration: underline; text-underline-offset: 0.2em; }
.review-choices { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; }
.review-choices button:first-child { grid-column: 1 / -1; }
.review-choices button {
  gap: 0.375rem;
  padding: 0.5rem 0.625rem;
  font-size: 0.875rem;
  font-weight: 650;
  line-height: 1.35;
  text-align: left;
}
.review-choices button span { min-width: 0; overflow-wrap: break-word; }
.review-label-short { display: none; }
.review-reject.button-secondary { color: #89352f; }
.review-reject.button-secondary:hover { background: #faeeeb; }
.review-reject.button-primary { background: #983a33; }
.review-reject.button-primary:hover { background: #7e302a; }
.review-form { grid-column: 1 / -1; border-top: 1px solid #dce8df; padding-top: 0.875rem; }
.review-form textarea { min-height: 6rem; }
.review-confirm { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0.5rem; margin-top: 0.75rem; }
.review-confirm button { min-height: 2.75rem; max-width: 100%; padding: 0.5rem 0.75rem; font-size: 0.875rem; line-height: 1.35; overflow-wrap: break-word; }
.review-status-note { grid-column: 1 / -1; color: #526057; font-size: 0.875rem; }
.review-decision > :is([role="status"], [role="alert"]) { grid-column: 1 / -1; margin-top: 0; }

.review-tool-list > * + * { border-top: 1px solid var(--admin-line); }
.review-tool-row {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  min-height: 3.25rem;
  padding: 0.625rem var(--admin-panel-x);
  color: #173d32;
  font-size: 0.9375rem;
  font-weight: 650;
  line-height: 1.45;
}
.review-tool-row p { font-weight: 400; }
summary.review-tool-row { cursor: pointer; list-style: none; }
summary.review-tool-row::-webkit-details-marker { display: none; }
summary.review-tool-row:is(:hover, :focus-visible), .review-tool[open] > summary { background: #f3f8f3; }
summary.review-tool-row:focus-visible { outline-offset: -3px; }
.review-tool-icon { width: 1.125rem; height: 1.125rem; color: #285c48; }
.review-tool-chevron { margin-left: auto; color: #285c48; }
.review-tool[open] .review-tool-chevron { rotate: 180deg; }
.review-tool-body, .review-tool-feedback { padding: 0.75rem var(--admin-panel-x); }
.review-tool-body { border-top: 1px solid var(--admin-line); }
.review-tool-feedback { font-size: 0.875rem; color: #285c48; background: #f0f6ef; }
.review-tool-form { margin-top: 0.75rem; }
.review-category-fields { display: grid; gap: 0.625rem; }
.review-category-fields > * { min-width: 0; }
.review-tool-footer { display: flex; justify-content: flex-end; margin-top: 0.75rem; }
.review-tool-footer button { width: 100%; }

@container review (max-width: 25rem) {
  .review-choices button:not(:first-child) > svg, .review-label-full { display: none; }
  .review-choices button { text-align: center; }
  .review-label-short { display: inline; }
}

@container review (min-width: 30rem) {
  .review-icon { display: grid; }
  .review-tool-footer button { width: auto; }
}

@container review (min-width: 42rem) {
  .review-choices { grid-template-columns: none; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); }
  .review-choices button:first-child { grid-column: auto; }
  .review-confirm { display: flex; flex-wrap: wrap; justify-content: flex-end; }
  .review-category-fields { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@container review (min-width: 57rem) {
  .review-decision { grid-template-columns: minmax(0, 1fr) auto; }
  .review-choices { grid-auto-columns: max-content; }
  .review-choices button { padding-inline: 0.875rem; }
}
</style>
