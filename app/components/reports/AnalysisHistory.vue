<script setup lang="ts">
import { analysisFailureMessage } from '#shared/constants/analysis'
import type { ReportAnalysis } from '../../../shared/types/report-api'
import { formatReportDate } from '~/utils/dates'

defineProps<{ analyses: ReportAnalysis[]; contentRevision: number }>()

const attemptLabels = { pending: 'Menunggu', processing: 'Sedang dianalisis', succeeded: 'Selesai', failed: 'Gagal' }
</script>

<template>
  <details class="mt-6 border-t border-line pt-4">
    <summary class="min-h-11 cursor-pointer content-center text-sm font-medium">Riwayat percobaan analisis ({{ analyses.length }})</summary>
    <ol class="mt-4 space-y-5">
      <li v-for="attempt in analyses" :key="attempt.id" class="border-l border-line pl-4 text-sm leading-6">
        <p class="font-medium">{{ attemptLabels[attempt.analysisStatus] }} · Revisi {{ attempt.reportRevision }}{{ attempt.reportRevision >= contentRevision ? ' · isi laporan saat ini' : ' · sebelum laporan diperbaiki' }}</p>
        <p class="text-charcoal/75">{{ formatReportDate(attempt.completedAt || attempt.createdAt) }}</p>
        <p v-if="attempt.analysisStatus === 'failed'" class="mt-1">{{ analysisFailureMessage(attempt.errorCode) }}</p>
        <p v-if="attempt.reportRevision < contentRevision && attempt.analysisStatus === 'succeeded'" class="mt-1 whitespace-pre-wrap">{{ attempt.visualObservation }}</p>
        <p class="mt-1 text-xs text-charcoal/70">{{ attempt.modelName }} · {{ attempt.promptVersion }}</p>
      </li>
    </ol>
  </details>
</template>
