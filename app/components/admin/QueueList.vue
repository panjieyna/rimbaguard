<script setup lang="ts">
import type { AdminMapReport } from '../../../shared/types/map-api'
import { THREAT_CATEGORY_LABELS } from '#shared/constants/domain'
import { CATEGORY_SOURCE_LABELS } from '#shared/constants/scoring'
import { formatReportDate, formatReportDay } from '~/utils/dates'

/** `summary` keeps each row short for the dashboard; the full queue shows every detail. */
defineProps<{ reports: AdminMapReport[]; caption: string; summary?: boolean }>()

const score = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 })
</script>

<template>
  <div class="admin-queue" :class="{ 'admin-queue-summary': summary }">
    <ul :aria-label="caption" role="list">
      <li v-for="report in reports" :key="report.id" class="queue-row">
        <div class="queue-report">
          <AdminEvidencePreview :report-id="report.id" :report-title="report.title" :report-code="report.reportCode" class="queue-evidence" />
          <div class="min-w-0">
            <p class="queue-reference">
              <span>{{ report.reportCode }}</span>
              <span v-if="report.isSimulation" class="queue-simulation">Simulasi</span>
            </p>
            <NuxtLink :to="`/admin/reports/${report.id}`" class="queue-title" :title="summary ? report.title : undefined">{{ report.title }}</NuxtLink>
            <p class="queue-category">{{ THREAT_CATEGORY_LABELS[report.effectiveCategory] }} <span>· <time v-if="summary" :datetime="report.createdAt">{{ formatReportDay(report.createdAt) }}</time><template v-else>{{ CATEGORY_SOURCE_LABELS[report.categorySource] }}</template></span></p>
            <p v-if="!summary" class="queue-location">
              <span>{{ report.locationName || 'Lokasi tanpa nama' }}</span>
              <time :datetime="report.createdAt">{{ formatReportDate(report.createdAt) }}</time>
            </p>
          </div>
        </div>
        <div class="queue-signals">
          <div class="queue-priority">
            <MapPriorityBadge class="queue-badge" :level="report.priority?.level ?? null" :stale="report.priority?.stale" />
            <p class="queue-score">{{ report.priority ? `Skor ${score.format(report.priority.totalScore)}/100` : 'Skor belum dihitung' }}</p>
          </div>
          <div class="min-w-0">
            <ReportsReportStatus class="queue-status" :data-status="report.status" :status="report.status" />
          </div>
        </div>
        <NuxtLink :to="`/admin/reports/${report.id}`" class="queue-review" :aria-label="`Tinjau laporan ${report.reportCode}`">
          Tinjau<AdminIcon name="chevron-right" class="size-4" />
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.admin-queue { container: queue / inline-size; overflow-wrap: anywhere; }

.queue-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.75rem 0.875rem;
  padding: 0.875rem var(--admin-panel-x);
}

.queue-row + .queue-row { border-top: 1px solid #e7ece7; }
.queue-row:hover, .queue-row:focus-within { background: #f8fbf8; }

.queue-report { grid-column: 1 / -1; display: flex; align-items: flex-start; gap: 0.75rem; min-width: 0; }
.queue-evidence { --evidence-width: clamp(3.75rem, 11cqi, 5.25rem); }
.queue-reference { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem 0.5rem; font-family: var(--font-mono); font-size: 0.8125rem; line-height: 1.4; color: #526057; }
.queue-simulation { border-radius: 0.25rem; background: #e6efe7; padding: 0.125rem 0.375rem; color: #285c48; font-family: var(--font-sans); font-size: 0.75rem; font-weight: 600; }
.queue-title { display: block; margin-top: 0.125rem; color: #173d32; font-size: 0.9375rem; font-weight: 650; line-height: 1.4; }
.queue-title:hover { text-decoration: underline; text-underline-offset: 0.175em; }
.queue-category, .queue-location, .queue-score { color: #526057; font-size: 0.8125rem; line-height: 1.5; }
.queue-category { margin-top: 0.25rem; }
.queue-category span { color: #57665d; }
.queue-location { display: flex; flex-wrap: wrap; column-gap: 0.625rem; margin-top: 0.25rem; }

.queue-signals { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4375rem 0.75rem; min-width: 0; }
.queue-priority { min-width: 0; }
.queue-priority :deep(.queue-badge) { font-size: 0.8125rem; line-height: 1.3; }
.queue-priority :deep(.queue-badge > span:first-child) { width: 1.25rem; height: 1.25rem; font-size: 0.6875rem; }
.queue-score { margin: 0.125rem 0 0 1.75rem; font-variant-numeric: tabular-nums; }

.queue-status {
  border-radius: 0.375rem;
  padding: 0.125rem 0.375rem;
  background: #edf2ef;
  color: #304f42;
  font-size: 0.8125rem;
  line-height: 1.4;
  gap: 0.375rem;
}

.queue-status[data-status="pending_verification"],
.queue-status[data-status="needs_more_information"] { background: #f8f0e0; color: #684b1c; }
.queue-status[data-status="analysis_failed"],
.queue-status[data-status="rejected"] { background: #faeeeb; color: #863d34; }
.queue-status :deep(> span:first-child) { margin-top: 0.35rem; }

.queue-review {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.125rem;
  min-height: 2.75rem;
  border: 1px solid #dce6de;
  border-radius: 0.625rem;
  padding-inline: 0.625rem;
  background: #fff;
  color: #245441;
  font-size: 0.8125rem;
  font-weight: 620;
  white-space: nowrap;
}

.queue-review:hover { border-color: #afc6b6; background: #eaf3eb; }

@container queue (min-width: 32rem) {
  .queue-row { grid-template-columns: minmax(0, 1fr) minmax(7rem, 27%) auto; }
  .queue-report { grid-column: auto; }
  .queue-signals { display: grid; }
}

@container queue (min-width: 48rem) {
  .queue-row { grid-template-columns: minmax(0, 1fr) minmax(15rem, 36%) auto; }
  .queue-signals { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); }
}

/* Dashboard: photo and title first, then priority and status on one line, at every width that fits them. */
@container queue (min-width: 26rem) {
  .admin-queue-summary .queue-row { grid-template-columns: minmax(0, 1fr) auto; gap: 0.25rem 0.875rem; padding-block: 0.5625rem; }
  .admin-queue-summary .queue-report { grid-column: 1; }
  .admin-queue-summary .queue-evidence { --evidence-width: 3.75rem; }
  .admin-queue-summary .queue-simulation { padding-block: 0; }
  .admin-queue-summary .queue-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .admin-queue-summary .queue-category { margin-top: 0.125rem; }
  .admin-queue-summary .queue-signals { display: flex; grid-row: 2; grid-column: 1 / -1; }
  .admin-queue-summary .queue-priority { display: flex; flex-wrap: wrap; align-items: center; column-gap: 0.625rem; }
  .admin-queue-summary .queue-score { margin: 0; }
}

@container queue (min-width: 32rem) {
  .admin-queue-summary .queue-signals { margin-left: 4.5rem; }
}
</style>
