<script setup lang="ts">
import type { ReportStatus } from '#shared/types/domain'
import { REPORT_STATUS_LABELS } from '#shared/constants/domain'
import { STATUS_DISPLAY_ORDER } from '#shared/constants/workflow'
import { formatCount, handlingStages, stageLabelOf, type HandlingStage } from '~/utils/analytics'

const props = defineProps<{
  title: string
  counts: { status: ReportStatus; count: number }[]
}>()

const flow = computed(() => handlingStages(props.counts))
const rows = computed(() => STATUS_DISPLAY_ORDER.map(status => ({ status, count: props.counts.find(row => row.status === status)?.count ?? 0 })))
const tone = (stage: HandlingStage) => stage.count === 0 ? 'empty' : stage.key === 'undecided' ? 'attention' : stage.key === 'resolved' ? 'done' : 'active'
</script>

<template>
  <figure class="stage-flow">
    <figcaption class="sr-only">{{ title }}</figcaption>
    <ol class="stage-list" role="list">
      <li v-for="stage in flow.stages" :key="stage.key" class="stage" :data-tone="tone(stage)">
        <p class="stage-label">{{ stage.label }}</p>
        <p class="stage-count">{{ formatCount(stage.count) }}<span class="sr-only"> laporan</span></p>
      </li>
    </ol>

    <p class="stage-rejected"><strong>{{ formatCount(flow.rejected) }}</strong> laporan ditolak</p>

    <AdminChartDataDrawer :title="title" trigger-label="Lihat rincian per status">
      <table>
        <caption class="sr-only">{{ title }}, rincian per status</caption>
        <thead><tr><th scope="col">Status</th><th scope="col">Jumlah</th></tr></thead>
        <tbody>
          <tr v-for="row in rows" :key="row.status">
            <th scope="row">{{ REPORT_STATUS_LABELS[row.status] }}<span class="stage-subline">Tahap {{ stageLabelOf(row.status).toLowerCase() }}</span></th>
            <td>{{ formatCount(row.count) }}</td>
          </tr>
        </tbody>
      </table>
      <section class="stage-guide">
        <h3>Arti tiap tahap</h3>
        <dl>
          <div v-for="stage in flow.stages" :key="stage.key">
            <dt>{{ stage.label }}</dt>
            <dd>{{ stage.description }}</dd>
          </div>
        </dl>
      </section>
    </AdminChartDataDrawer>
  </figure>
</template>

<style scoped>
.stage-flow { min-width: 0; container-type: inline-size; }
.stage-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0.5rem; }

.stage {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
  min-height: 3.125rem;
  border: 1px solid #e0e8e0;
  border-radius: 0.625rem;
  padding: 0.5rem 0.75rem;
  background: #f5f8f5;
  color: #173d32;
}

.stage[data-tone="attention"] { border-color: #eaddc3; background: #fcf7eb; }
.stage[data-tone="done"] { border-color: #cfe2d4; background: #eaf4ec; }
.stage[data-tone="empty"] { background: #fff; color: #526057; }
.stage-label { font-size: 0.875rem; font-weight: 600; line-height: 1.35; overflow-wrap: break-word; }
.stage-count { font-size: 1.125rem; font-weight: 660; line-height: 1.2; font-variant-numeric: tabular-nums; }
.stage-rejected { margin-top: 0.75rem; color: #526057; font-size: 0.875rem; }
.stage-rejected strong { color: #173d32; font-weight: 650; }
.stage-subline { display: block; margin-top: 0.125rem; font-size: 0.875rem; line-height: 1.375rem; color: #5c665f; }

.stage-guide { margin-top: 1rem; padding: 0.75rem; border-radius: 0.625rem; background: #f4f7f3; color: #46564c; font-size: 0.875rem; }
.stage-guide h3 { color: #173d32; font-weight: 650; }
.stage-guide dl { display: grid; gap: 0.5rem; margin-top: 0.5rem; }
.stage-guide dt { font-weight: 600; color: #173d32; }

@media (min-width: 48rem) {
  @container (min-width: 26rem) {
    .stage-list { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
}
</style>
