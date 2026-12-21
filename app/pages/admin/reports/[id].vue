<script setup lang="ts">
import type { ReportDetailResponse } from '../../../../shared/types/report-api'
import { THREAT_CATEGORY_LABELS } from '#shared/constants/domain'
import { formatReportDate } from '~/utils/dates'

definePageMeta({ middleware: 'auth', layout: 'admin' })
useSeoMeta({ title: 'Tinjau Laporan — RimbaGuard', robots: 'noindex' })
const route = useRoute()
const id = computed(() => String(route.params.id))
const requestFetch = useRequestFetch()
const { data, status, error, refresh } = await useAsyncData(`admin-report-${id.value}`,
  () => requestFetch<ReportDetailResponse>(`/api/admin/reports/${id.value}`))
const evidenceError = ref(false)
const ready = ref(false)
onMounted(() => { ready.value = true })
</script>

<template>
  <div class="admin-page">
    <NuxtLink to="/admin/reports" class="flex min-h-11 w-fit items-center gap-2 text-sm font-medium text-forest-700 hover:underline"><AdminIcon name="chevron-down" class="size-4 rotate-90" />Kembali ke antrean</NuxtLink>
    <p v-if="status === 'pending' && !data" role="status" class="notice">Memuat laporan…</p>
    <div v-else-if="error" role="alert" class="notice"><h1 class="text-xl font-semibold">Laporan belum dapat dimuat.</h1><p class="mt-2">{{ error.statusCode === 404 ? 'Laporan tidak ditemukan.' : 'Periksa koneksi atau sesi Anda.' }}</p><button type="button" class="text-link mt-3 min-h-11" :disabled="!ready" @click="refresh()">Coba kembali</button></div>
    <template v-else-if="data && data.review">
      <header class="admin-page-header detail-header">
        <div class="flex flex-wrap items-center gap-3 text-sm"><span class="font-mono text-charcoal/75">{{ data.report.reportCode }}</span><ReportsReportStatus :status="data.report.status" /><span v-if="data.report.isPublic" class="rounded bg-sage-100 px-2 py-0.5 text-xs font-medium text-forest-900">Dipublikasikan</span></div>
        <h1 class="admin-page-title mt-2 max-w-5xl">{{ data.report.title }}</h1>
        <dl class="mt-3 flex flex-wrap gap-x-6 gap-y-1.5 text-sm">
          <div><dt class="inline text-charcoal/75">Kategori pelapor: </dt><dd class="inline">{{ THREAT_CATEGORY_LABELS[data.report.category] }}</dd></div>
          <div v-if="data.review.officerCategory"><dt class="inline text-charcoal/75">Koreksi petugas: </dt><dd class="inline">{{ THREAT_CATEGORY_LABELS[data.review.officerCategory] }}</dd></div>
          <div><dt class="inline text-charcoal/75">Waktu kejadian: </dt><dd class="inline">{{ formatReportDate(data.report.incidentTime) }}</dd></div>
          <div><dt class="inline text-charcoal/75">Dikirim: </dt><dd class="inline">{{ formatReportDate(data.report.createdAt) }}</dd></div>
          <div><dt class="inline text-charcoal/75">Revisi: </dt><dd class="inline">{{ data.report.revision }}</dd></div>
        </dl>
      </header>
      <p v-if="data.report.isSimulation" class="notice flex items-center gap-2.5 font-medium"><AdminIcon name="database" class="size-4 shrink-0" /><span>Data simulasi untuk pengujian. Dikecualikan dari statistik nyata dan tidak dapat dipublikasikan.</span></p>

      <AdminReviewActions :report="data.report" :review="data.review" :refresh-report="refresh">
        <template #evidence>
          <section id="bukti-laporan" class="admin-panel detail-panel" aria-labelledby="evidence-title" tabindex="-1">
            <div class="flex flex-wrap items-center justify-between gap-x-4">
              <h2 id="evidence-title" class="admin-section-title">Bukti dan deskripsi</h2>
              <a v-if="data.review.allowedTransitions.length" href="#verifikasi-laporan" class="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-forest-700 hover:underline">Ke tindakan verifikasi<AdminIcon name="arrow-right" class="size-4" /></a>
            </div>
            <img v-show="!evidenceError" :src="data.evidenceUrl" alt="Foto bukti yang dilampirkan pelapor" class="detail-photo" @error="evidenceError = true" @load="evidenceError = false">
            <div v-if="evidenceError" class="notice mt-5" role="status">Foto belum dapat dimuat. <button type="button" class="text-link" @click="evidenceError = false; refresh()">Coba kembali</button></div>
            <p class="mt-5 max-w-3xl whitespace-pre-wrap break-words body-copy">{{ data.report.description }}</p>
          </section>
          <div class="detail-location-analysis">
            <section class="admin-panel detail-panel detail-location" aria-labelledby="location-title">
              <h2 id="location-title" class="admin-section-title">Lokasi kejadian</h2>
              <p class="mt-2 body-copy">{{ data.report.locationName || 'Lokasi tanpa nama' }}</p>
              <p class="mt-1 break-words font-mono text-sm">{{ data.report.latitude }}, {{ data.report.longitude }}</p>
              <p class="form-hint">Titik yang ditandai pelapor bisa berbeda dari lokasi kejadian.</p>
              <ClientOnly>
                <MapLocationMap class="location-map" :model-value="{ latitude: data.report.latitude, longitude: data.report.longitude }" />
                <template #fallback><p class="location-map-placeholder admin-muted" role="status">Memuat peta lokasi…</p></template>
              </ClientOnly>
              <NuxtLink :to="{ path: '/admin/map', query: { report: data.report.id, dataset: data.report.isSimulation ? 'simulation' : 'real' } }" class="location-map-link">
                Lihat di peta prioritas<AdminIcon name="arrow-right" class="size-4" />
              </NuxtLink>
            </section>
            <ReportsAnalysisPanel class="admin-panel detail-panel" :report="data.report" :analyses="data.analyses" :can-analyze="data.canAnalyze" :can-force-analysis="data.canForceAnalysis" :refresh-report="refresh" compact />
          </div>
          <ReportsPriorityPanel v-if="data.priorityStatus" class="admin-panel detail-panel" :priorities="data.priorities" :status="data.priorityStatus" />
        </template>
        <template #audit>
          <section class="admin-panel detail-panel" aria-labelledby="audit-title"><h2 id="audit-title" class="admin-section-title">Riwayat dan audit</h2><p class="form-hint">Setiap tindakan penting tercatat beserta pelaku, status, catatan, dan waktunya.</p><ReportsTimeline :updates="data.updates" officer-view /></section>
        </template>
      </AdminReviewActions>
    </template>
  </div>
</template>

<style scoped>
.detail-header { display: block; }
#bukti-laporan { scroll-margin-top: 5.5rem; }
.detail-photo { display: block; width: auto; height: auto; max-width: 100%; max-height: min(65dvh, 32.5rem); margin: 0.75rem auto 0; border-radius: 0.625rem; }
/* The analysis and priority panels are shared with the reporter's page, where they are plain sections. */
.detail-panel { border: 1px solid var(--admin-line); padding: 1rem var(--admin-panel-x) 1.25rem; }
/* The page is as wide as the other officer pages; long text keeps a readable line length. */
.detail-panel :deep(.body-copy) { max-width: 48rem; }

.detail-location-analysis { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--admin-gap); }
.location-map, .location-map-placeholder { margin-top: 0.75rem; }
.location-map :deep(.leaflet-container), .location-map-placeholder {
  aspect-ratio: 4 / 3;
  height: auto;
  max-height: min(20rem, 50dvh);
}
.location-map-placeholder { display: grid; place-items: center; border-radius: 0.625rem; background: #f2f7f2; }
.location-map-link { display: inline-flex; align-items: center; gap: 0.375rem; min-height: 2.75rem; color: #285c48; font-size: 0.875rem; font-weight: 600; }
.location-map-link:hover { text-decoration: underline; text-underline-offset: 0.2em; }

@container review (min-width: 50rem) {
  .detail-location-analysis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
