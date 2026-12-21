<script setup lang="ts">
withDefaults(defineProps<{ title: string; triggerLabel?: string; contentLabel?: string }>(), {
  triggerLabel: 'Lihat data sebagai tabel',
  contentLabel: 'Data tabel',
})

const id = useId()
const drawer = ref<HTMLDialogElement>()
const trigger = ref<HTMLButtonElement>()

function open() {
  if (drawer.value && !drawer.value.open) drawer.value.showModal()
}

function close() {
  drawer.value?.close()
}

function restoreFocus() {
  if (trigger.value?.isConnected) trigger.value.focus({ preventScroll: true })
}

function closeBackdrop(event: MouseEvent) {
  const bounds = drawer.value?.getBoundingClientRect()
  if (!bounds) return
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) close()
}
</script>

<template>
  <div class="chart-data">
    <button
      ref="trigger"
      type="button"
      class="chart-data-trigger"
      aria-haspopup="dialog"
      :aria-controls="`${id}-drawer`"
      @click="open"
    >
      <AdminIcon name="reports" class="size-4" />
      <span class="chart-data-trigger-label">{{ triggerLabel }}</span>
      <AdminIcon name="chevron-right" class="ml-auto size-4" />
    </button>
    <dialog
      :id="`${id}-drawer`"
      ref="drawer"
      class="chart-data-drawer"
      :aria-labelledby="`${id}-heading`"
      @click.self="closeBackdrop"
      @close="restoreFocus"
    >
      <header class="chart-data-heading">
        <h2 :id="`${id}-heading`">{{ title }}</h2>
        <button type="button" class="chart-data-close" autofocus @click="close">Tutup</button>
      </header>
      <div class="chart-data-scroll" tabindex="0" role="region" :aria-label="contentLabel">
        <slot />
      </div>
    </dialog>
  </div>
</template>

<style scoped>
:global(html:has(.chart-data-drawer[open])) { overflow: hidden; }

.chart-data { margin-top: 1rem; border-top: 1px solid #e5eae3; padding-top: 0.5rem; }

.chart-data-trigger, .chart-data-close {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.75rem;
  border-radius: 0.5rem;
  padding: 0.375rem 0.625rem;
  color: #285c48;
  font-weight: 600;
  text-align: left;
}

.chart-data-trigger { width: 100%; font-size: 0.875rem; }
.chart-data-trigger-label { min-width: 0; overflow-wrap: break-word; }
.chart-data-close {
  border: 1px solid #dce6de;
  background: #fff;
  line-height: 1.25;
  white-space: nowrap;
}
.chart-data-trigger:hover, .chart-data-close:hover { background: #edf4ee; }

.chart-data-drawer {
  position: fixed;
  inset: auto 0 0;
  width: 100%;
  max-width: none;
  max-height: min(82dvh, 40rem);
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: 1rem 1rem 0 0;
  background: #fff;
  color: #242b28;
  box-shadow: 0 0 2rem rgb(12 35 25 / 18%);
}

.chart-data-drawer[open] { display: grid; grid-template-rows: auto minmax(0, 1fr); }
.chart-data-drawer::backdrop { background: rgb(12 30 22 / 48%); }

.chart-data-heading {
  display: grid;
  grid-template-columns: minmax(0, 1fr) max-content;
  align-items: center;
  gap: 0.75rem;
  padding: 0.875rem 1rem;
  border-bottom: 1px solid #dce6de;
  background: #f7faf7;
}

.chart-data-heading h2 { color: #173d32; font-size: 1.125rem; line-height: 1.4; font-weight: 650; overflow-wrap: break-word; }
.chart-data-scroll { container-type: inline-size; min-height: 0; padding: 0 1rem 1rem; overflow: auto; overscroll-behavior: contain; }
.chart-data-scroll:focus-visible { outline-offset: -3px; }

.chart-data-scroll :deep(table) {
  width: 100%;
  text-align: left;
  font-size: 0.9375rem;
  line-height: 1.5;
}

.chart-data-scroll :deep(thead) { position: sticky; top: 0; background: #f1f5ef; color: #46564c; }
.chart-data-scroll :deep(th), .chart-data-scroll :deep(td) {
  padding: 0.65rem 0.75rem;
  border-bottom: 1px solid #e5eae3;
  overflow-wrap: anywhere;
}
.chart-data-scroll :deep(thead th) { font-weight: 600; overflow-wrap: break-word; }
.chart-data-scroll :deep(tbody th) { font-weight: 400; }
.chart-data-scroll :deep(th:last-child), .chart-data-scroll :deep(td:last-child) { text-align: right; }
.chart-data-scroll :deep(td:last-child) {
  width: 1%;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

@container (min-width: 14rem) {
  .chart-data-scroll :deep(thead th:last-child) { white-space: nowrap; }
}

@media (min-width: 48rem) {
  .chart-data-drawer {
    inset: 0 0 0 auto;
    width: min(28rem, 100%);
    height: 100dvh;
    max-height: none;
    border-radius: 1rem 0 0 1rem;
  }

  .chart-data-heading { padding: 1.125rem 1.25rem; }
  .chart-data-scroll { padding-inline: 1.25rem; }
}
</style>
