<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import { formatCount } from '~/utils/analytics'
import type { AdminIconName } from '~/types/admin-ui'

withDefaults(defineProps<{
  label: string
  value: number
  sourceLabel?: string
  hint?: string
  to?: RouteLocationRaw
  icon?: AdminIconName
  tone?: 'forest' | 'amber' | 'red'
  featured?: boolean
}>(), { icon: 'reports', tone: 'forest', featured: false })
</script>

<template>
  <div class="admin-stat-tile" :data-tone="tone" :class="{ 'stat-featured': featured, 'stat-clickable': to }">
    <dt class="stat-label">
      {{ label }}
      <span v-if="sourceLabel" class="stat-source">{{ sourceLabel }}</span>
    </dt>
    <dd class="stat-value">
      <span class="stat-icon"><AdminIcon :name="icon" class="size-[1.125rem]" /></span>
      <span>{{ formatCount(value) }}</span>
    </dd>
    <dd v-if="hint" class="stat-hint">{{ hint }}</dd>
    <dd v-if="to" class="stat-action">
      <NuxtLink :to="to" class="stat-link" :aria-label="`Lihat laporan: ${label}`"><AdminIcon name="arrow-right" class="size-4" /></NuxtLink>
    </dd>
  </div>
</template>

<style scoped>
.admin-stat-tile {
  --stat-tint: #eaf4ed;
  --stat-ink: #285c48;
  position: relative;
  display: grid;
  align-content: start;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.25rem;
  min-width: 0;
  border: 1px solid #dce6de;
  border-radius: 0.875rem;
  padding: clamp(0.75rem, 1.35vw, 1.125rem);
  background: #fff;
  box-shadow: 0 2px 4px rgb(18 48 34 / 4%);
  color: #173d32;
}

.stat-featured { border-color: #c9ddce; background: #e7f1e9; }
.stat-featured .stat-icon { background: #d4e8db; }
.admin-stat-tile[data-tone="amber"] { --stat-tint: #faf0db; --stat-ink: #744b19; }
.admin-stat-tile[data-tone="red"] { --stat-tint: #faede9; --stat-ink: #943e34; }
.stat-clickable:hover { border-color: #93b4a1; background: #f8fbf9; }

.stat-icon {
  display: grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  margin-bottom: 0.625rem;
  border-radius: 0.625rem;
  background: var(--stat-tint);
  color: var(--stat-ink);
}

.stat-value {
  grid-row: 1;
  font-size: clamp(1.75rem, 2.8vw, 2.375rem);
  line-height: 1.08;
  font-weight: 680;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.045em;
  overflow-wrap: anywhere;
}

.stat-label { grid-row: 2; font-size: 0.875rem; font-weight: 620; line-height: 1.35; }
.stat-source { display: block; margin-top: 0.1875rem; color: #526057; font-size: 0.8125rem; font-weight: 500; line-height: 1.45; overflow-wrap: break-word; }
.stat-hint { color: #526057; font-size: 0.8125rem; line-height: 1.45; }
.stat-action { display: contents; }

.stat-link {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  padding: 0.5625rem;
  border-radius: inherit;
  color: #285c48;
}

.stat-link svg { box-sizing: content-box; border-radius: 0.5rem; padding: 0.375rem; }
.stat-link:hover svg, .stat-link:focus-visible svg { background: #e6f0e8; }
</style>
