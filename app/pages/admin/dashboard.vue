<script setup lang="ts">
import type { AdminDashboardResponse } from '../../../shared/types/admin-api'
import { REPORT_STATUS_LABELS, THREAT_CATEGORY_LABELS } from '#shared/constants/domain'
import { ANALYTICS_DATASETS, ANALYTICS_DATASET_LABELS, ANALYTICS_TOTAL_SOURCE_LABELS, STATUS_DISPLAY_ORDER } from '#shared/constants/workflow'
import { formatCount, formatDateRange, timeBuckets } from '~/utils/analytics'

definePageMeta({ middleware: 'auth', layout: 'admin' })
useSeoMeta({ title: 'Ringkasan Petugas — RimbaGuard', robots: 'noindex' })
const route = useRoute()
const dataset = computed(() => ANALYTICS_DATASETS.find(option => option === route.query.dataset) ?? 'real')
const requestFetch = useRequestFetch()
const { data, status, error, refresh } = await useAsyncData('admin-dashboard',
  () => requestFetch<AdminDashboardResponse>('/api/admin/dashboard', { query: { dataset: dataset.value } }), { watch: [dataset] })

const summary = computed(() => data.value?.analytics.summary)
const daily = computed(() => data.value ? timeBuckets(data.value.analytics.daily, 30) : [])
const categories = computed(() => [...(data.value?.analytics.categoryCounts ?? [])].sort((a, b) => b.count - a.count))
const statuses = computed(() => STATUS_DISPLAY_ORDER.map(status => ({ status, count: data.value?.analytics.statusCounts.find(item => item.status === status)?.count ?? 0 })))
const rangeEmpty = computed(() => data.value?.analytics.rangeTotal === 0)
const queueLink = (query: Record<string, string> = {}) => ({ path: '/admin/reports', query: { dataset: dataset.value, ...query } })
const analyticsLink = computed(() => ({ path: '/admin/analytics', query: dataset.value === 'real' ? {} : { dataset: dataset.value } }))
</script>


<template>
  <div class="admin-page dashboard-page">
    <AdminPageHeader title="Ringkasan" description="Pantau laporan hutan dan tentukan tindak lanjutnya.">
      <div class="dashboard-data">
        <p id="dashboard-source">Sumber data</p>
        <nav aria-labelledby="dashboard-source" class="dashboard-switch">
          <NuxtLink
            v-for="option in ANALYTICS_DATASETS"
            :key="option"
            :to="{ query: option === 'real' ? {} : { dataset: option } }"
            :aria-current="dataset === option ? 'page' : undefined"
          >{{ ANALYTICS_DATASET_LABELS[option] }}</NuxtLink>
        </nav>
      </div>
    </AdminPageHeader>
    <p v-if="status === 'pending'" role="status" class="notice">Memuat ringkasan…</p>
    <div v-else-if="error" role="alert" class="notice"><p>Ringkasan belum dapat dimuat. Periksa koneksi atau sesi Anda.</p><button type="button" class="text-link mt-3 min-h-11" @click="refresh()">Coba kembali</button></div>
    <template v-else-if="data && summary">
      <p v-if="data.refresh.status !== 'fresh'" role="status" class="notice">Sebagian skor prioritas belum dapat diperbarui; urutan memakai perhitungan terakhir.</p>
      <section aria-labelledby="summary-title">
        <h2 id="summary-title" class="sr-only">Kondisi laporan saat ini</h2>
        <dl class="dashboard-stats">
          <AdminStatTile class="dashboard-total" label="Total laporan" :source-label="ANALYTICS_TOTAL_SOURCE_LABELS[data.analytics.range.dataset]" :value="summary.total" icon="reports" featured />
          <AdminStatTile label="Menunggu verifikasi" :value="summary.pendingVerification" icon="clock" tone="amber" :to="queueLink({ scope: 'pending_verification' })" />
          <AdminStatTile label="Prioritas tinggi aktif" :value="summary.highPriority" icon="alert" tone="red" :to="queueLink({ priority: 'high' })" />
          <AdminStatTile label="Telah diverifikasi" :value="summary.verified" hint="Termasuk yang sedang ditindaklanjuti dan selesai" icon="shield" />
          <AdminStatTile label="Selesai ditangani" :value="summary.resolved" :hint="summary.rejected ? `${formatCount(summary.rejected)} laporan ditolak` : undefined" icon="check" />
        </dl>
      </section>

      <div v-if="summary.analysisFailed" class="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E8D9B9] bg-[#FCF7EB] px-5 py-4">
        <p class="flex items-start gap-3 text-sm leading-6 text-[#75501C]"><AdminIcon name="alert" class="mt-0.5 size-5" /><span><strong>{{ summary.analysisFailed }} laporan perlu tinjauan manual.</strong> Analisis AI belum berhasil; bukti tetap dapat diperiksa.</span></p>
        <NuxtLink :to="queueLink({ scope: 'analysis_failed' })" class="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#75501C] hover:underline">Tinjau laporan<AdminIcon name="arrow-right" class="size-4" /></NuxtLink>
      </div>

      <div class="dashboard-overview">
        <section class="admin-panel dashboard-panel" aria-labelledby="queue-title">
          <div class="admin-panel-header">
            <div>
              <h2 id="queue-title" class="admin-section-title">Antrean prioritas</h2>
              <p class="admin-muted">{{ formatCount(data.queueTotal) }} laporan aktif<span v-if="data.queueTotal > data.queue.length"> · {{ formatCount(data.queue.length) }} skor tertinggi</span></p>
            </div>
            <NuxtLink :to="queueLink()" class="dashboard-link">Lihat antrean<AdminIcon name="arrow-right" class="size-4" /></NuxtLink>
          </div>
          <div v-if="!data.queue.length" class="dashboard-empty">
            <span class="dashboard-empty-icon"><AdminIcon name="check" class="size-5" /></span>
            <p>Tidak ada laporan aktif pada pilihan data ini.</p>
          </div>
          <AdminQueueList v-else :reports="data.queue" caption="Laporan aktif dengan prioritas tertinggi" summary />
        </section>

        <section class="admin-panel dashboard-panel dashboard-trend-panel" aria-labelledby="trend-title">
          <div class="admin-panel-header">
            <div><h2 id="trend-title" class="admin-section-title">Laporan masuk</h2><p class="admin-muted">30 hari terakhir</p></div>
            <NuxtLink :to="analyticsLink" class="dashboard-link">Analitik<AdminIcon name="arrow-right" class="size-4" /></NuxtLink>
          </div>
          <div class="dashboard-trend">
            <p class="dashboard-trend-total">{{ formatCount(data.analytics.rangeTotal) }} <span>laporan</span></p>
            <p class="admin-muted">{{ formatDateRange(data.analytics.range.from, data.analytics.range.to) }} WIB</p>
            <p v-if="rangeEmpty" class="dashboard-trend-empty">Belum ada laporan pada rentang ini.</p>
            <ClientOnly v-else>
              <AdminBarChart class="dashboard-trend-chart mt-4" title="Laporan masuk per hari, 30 hari terakhir" :labels="daily.map(item => item.label)" :values="daily.map(item => item.count)" category-title="Tanggal" height-class="h-44" />
              <template #fallback><p class="admin-muted mt-4 h-44">Memuat grafik…</p></template>
            </ClientOnly>
          </div>
        </section>
      </div>

      <section v-if="!rangeEmpty" aria-labelledby="charts-title">
        <h2 id="charts-title" class="admin-section-title mb-3">Rincian 30 hari terakhir</h2>
        <div class="dashboard-breakdown">
          <div class="admin-panel dashboard-panel p-4 sm:p-5">
            <h3 class="text-base font-semibold text-forest-900">Kategori ancaman</h3>
            <p class="admin-muted mt-1">Kategori terbaru dari petugas, AI, atau pelapor.</p>
            <ClientOnly><AdminBarChart class="mt-4" title="Distribusi kategori ancaman, 30 hari terakhir" :labels="categories.map(item => THREAT_CATEGORY_LABELS[item.category])" :values="categories.map(item => item.count)" horizontal tip-labels height-class="h-72" /></ClientOnly>
          </div>
          <div class="admin-panel dashboard-panel p-4 sm:p-5">
            <h3 class="text-base font-semibold text-forest-900">Status penanganan</h3>
            <p class="admin-muted mt-1">Status terkini laporan pada rentang ini.</p>
            <ClientOnly><AdminBarChart class="mt-4" title="Distribusi status laporan, 30 hari terakhir" :labels="statuses.map(item => REPORT_STATUS_LABELS[item.status])" :values="statuses.map(item => item.count)" horizontal tip-labels height-class="h-72" /></ClientOnly>
          </div>
        </div>
      </section>

    </template>
  </div>
</template>

<style scoped>
.dashboard-page {
  container: dashboard / inline-size;
}

.dashboard-data { min-width: 0; }
.dashboard-data > p { margin: 0 0 0.25rem; font-size: 0.8125rem; font-weight: 600; }

.dashboard-switch {
  display: inline-grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: stretch;
  gap: 0.125rem;
  padding: 0.1875rem;
  border: 1px solid var(--admin-line);
  border-radius: 0.75rem;
  background: #fff;
}

.dashboard-switch a {
  display: grid;
  place-items: center;
  min-height: 2.75rem;
  padding: 0.25rem 0.5rem;
  border-radius: 0.5rem;
  text-align: center;
  font-size: 0.8125rem;
  line-height: 1.35;
  font-weight: 600;
  color: #2d5142;
}

.dashboard-switch a[aria-current="page"] { background: #173d32; color: #fff; }
.dashboard-switch a:not([aria-current]):hover { background: #edf4ee; }

.dashboard-stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.625rem;
}

.dashboard-total { grid-column: 1 / -1; }
.dashboard-overview, .dashboard-breakdown { display: grid; gap: var(--admin-gap); }
.dashboard-overview { align-items: start; }

.dashboard-panel :deep(canvas) { max-width: 100%; }

.dashboard-link {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  min-height: 2.5rem;
  border: 1px solid var(--admin-line);
  border-radius: 0.625rem;
  padding: 0.35rem 0.625rem;
  color: #285c48;
  font-size: 0.8125rem;
  font-weight: 620;
}

.dashboard-link:hover { background: #eaf2eb; }
.dashboard-empty { display: grid; justify-items: center; gap: 0.75rem; padding: 2rem 1rem; text-align: center; color: #526057; }
.dashboard-empty-icon { display: grid; place-items: center; width: 2.5rem; height: 2.5rem; border-radius: 0.75rem; background: #e5f1e8; color: #285c48; }
.dashboard-trend { padding: 0.875rem var(--admin-panel-x) 0.625rem; }
.dashboard-trend-total { color: #173d32; font-size: 2rem; font-weight: 680; letter-spacing: -0.045em; line-height: 1.3; font-variant-numeric: tabular-nums; }
.dashboard-trend-total span { color: #526057; font-size: 0.875rem; font-weight: 500; letter-spacing: 0; }
.dashboard-trend-empty { margin-block: 0.875rem 0.375rem; padding: 1rem; border-radius: 0.75rem; background: #f1f6f1; color: #496055; font-size: 0.875rem; }

@container dashboard (width < 42rem) {
  .dashboard-stats > .dashboard-total {
    grid-template-columns: minmax(0, 1fr) auto;
    align-content: center;
    align-items: center;
    gap: 0.75rem;
    min-height: 4.25rem;
    padding-inline: 3.625rem 1rem;
  }

  .dashboard-total :deep(.stat-label) { grid-area: 1 / 1; }
  .dashboard-total :deep(.stat-value) { grid-area: 1 / 2; text-align: right; }

  .dashboard-total :deep(.stat-icon) {
    position: absolute;
    inset: 50% auto auto 0.875rem;
    margin: 0;
    translate: 0 -50%;
  }
}

@container dashboard (min-width: 42rem) {
  .dashboard-stats { grid-template-columns: repeat(5, minmax(0, 1fr)); }
  .dashboard-total { grid-column: auto; }
  .dashboard-breakdown { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

/* Queue and trend share one width and one height, in line with the two panels below. */
@container dashboard (min-width: 60rem) {
  .dashboard-overview {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: stretch;
  }

  .dashboard-trend-panel, .dashboard-trend { display: flex; flex-direction: column; }
  .dashboard-trend { flex: 1; }
  .dashboard-trend-chart { display: grid; grid-template-rows: minmax(11rem, 1fr) auto; flex: 1; }
  .dashboard-trend-chart :deep(.chart-frame) { height: auto; contain: size; }
  .dashboard-trend-empty { display: grid; place-items: center; flex: 1; }
}
</style>
