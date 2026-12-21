<script setup lang="ts">
// Layered waves at the foot of the hero. The strip sits in the hero's flow,
// below its full-screen content, so it lengthens the video instead of covering
// it: the crests overlap only that extra length. The front layer matches the
// statistics band's #12372B so the two meet without a seam.
const root = ref<HTMLElement>()
const inView = ref(true)
let observer: IntersectionObserver | undefined

onMounted(() => {
  if (!root.value || !('IntersectionObserver' in window)) return
  observer = new IntersectionObserver(entries => {
    inView.value = entries.some(entry => entry.isIntersecting)
  })
  observer.observe(root.value)
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="root" class="hero-wave" :class="{ 'is-paused': !inView }" aria-hidden="true">
    <svg class="hero-wave-svg" viewBox="0 24 150 28" preserveAspectRatio="none" focusable="false">
      <defs>
        <path id="hero-wave-path" d="M-160 44c30 0 58-18 88-18s58 18 88 18 58-18 88-18 58 18 88 18v44h-352z" />
      </defs>
      <g class="hero-wave-layers">
        <use href="#hero-wave-path" x="48" y="0" fill="#A3C9A8" fill-opacity="0.3" />
        <use href="#hero-wave-path" x="48" y="3" fill="#5E9475" fill-opacity="0.5" />
        <use href="#hero-wave-path" x="48" y="5" fill="#2C6450" fill-opacity="0.85" />
        <use href="#hero-wave-path" x="48" y="7" fill="#12372B" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.hero-wave {
  /* Positioned so it paints above the absolutely placed video and shade. */
  position: relative;
  height: 4.5rem;
  overflow: hidden;
  pointer-events: none;
}
.hero-wave-svg { display: block; width: 100%; height: 100%; }

.hero-wave-layers use { animation: hero-wave-drift 30s cubic-bezier(0.55, 0.5, 0.45, 0.5) infinite; }
.hero-wave-layers use:nth-child(1) { animation-delay: -2s; animation-duration: 18s; }
.hero-wave-layers use:nth-child(2) { animation-delay: -3s; animation-duration: 24s; }
.hero-wave-layers use:nth-child(3) { animation-delay: -4s; animation-duration: 32s; }
.hero-wave-layers use:nth-child(4) { animation-delay: -5s; animation-duration: 48s; }
.hero-wave.is-paused .hero-wave-layers use { animation-play-state: paused; }

/* One wavelength of the path is 176 units, so the loop restarts invisibly. */
@keyframes hero-wave-drift {
  from { transform: translateX(-90px); }
  to { transform: translateX(85px); }
}

@media (min-width: 40rem) { .hero-wave { height: 6rem; } }
@media (min-width: 64rem) { .hero-wave { height: 7.5rem; } }

@media (prefers-reduced-motion: reduce) {
  .hero-wave-layers use { animation: none; }
}
</style>
