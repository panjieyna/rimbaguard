<script setup lang="ts">
// A stack of framed forest photos. The front card flies out to the left and
// tucks in behind the others. The progress bar in the active dot is a CSS
// animation, and its end advances the slide, so pausing that animation (the
// pause button, hover, keyboard focus, out of view) pauses the rotation in
// step. Reduced motion removes the animation, so nothing rotates by itself.
interface Slide {
  src: string
  srcset: string
  width: number
  height: number
  alt: string
  title: string
  text: string
  credit?: { author: string, source: string }
}

const slides: Slide[] = [
  {
    src: '/images/about-rainforest.webp',
    srcset: '/images/about-rainforest-768.webp 768w, /images/about-rainforest.webp 1254w',
    width: 1254,
    height: 1254,
    alt: 'Ilustrasi hutan tropis dengan pepohonan tinggi dan pakis di lantai hutan',
    title: 'Rumah bagi kehidupan',
    text: 'Dari lantai hutan hingga tajuk, hutan tropis menyediakan tempat hidup bagi beragam tumbuhan dan satwa.',
  },
  {
    src: '/images/about-forest-roots-864.webp',
    srcset: '/images/about-forest-roots-480.webp 480w, /images/about-forest-roots-864.webp 864w, /images/about-forest-roots-1296.webp 1296w',
    width: 864,
    height: 720,
    alt: 'Akar pohon mengkundor menjalar di permukaan tanah hutan',
    title: 'Akar yang menjaga tanah',
    text: 'Akar pohon membantu menahan tanah, sementara lantai hutan membantu air hujan meresap.',
    credit: {
      author: 'Chamberlain of Nilai',
      source: 'https://commons.wikimedia.org/wiki/File:Buttress_roots_of_Mengkundor_tree.jpg',
    },
  },
  {
    src: '/images/about-langsa-mangroves-864.webp',
    srcset: '/images/about-langsa-mangroves-480.webp 480w, /images/about-langsa-mangroves-864.webp 864w, /images/about-langsa-mangroves-1296.webp 1296w',
    width: 864,
    height: 720,
    alt: 'Aliran air berkelok di antara pepohonan mangrove di Langsa, Aceh',
    title: 'Mangrove menjaga pesisir',
    text: 'Di Langsa, Aceh, mangrove membantu meredam gelombang dan melindungi pesisir dari abrasi.',
    credit: {
      author: 'M. Wildan Faris',
      source: 'https://commons.wikimedia.org/wiki/File:Hutan_Mangrove_Sumatera.jpg',
    },
  },
  {
    src: '/images/about-sumatran-orangutan-864.webp',
    srcset: '/images/about-sumatran-orangutan-480.webp 480w, /images/about-sumatran-orangutan-864.webp 864w, /images/about-sumatran-orangutan-1296.webp 1296w',
    width: 864,
    height: 720,
    alt: 'Orangutan sumatra bergelantungan pada dahan di Bukit Lawang',
    title: 'Orangutan di tajuk hutan',
    text: 'Di Bukit Lawang, orangutan sumatra bergantung pada tajuk hutan untuk mencari makan dan berpindah dari pohon ke pohon.',
    credit: {
      author: 'HaidirAndiNovianto',
      source: 'https://commons.wikimedia.org/wiki/File:Orangutan_Sumatra_di_Bukit_Lawang.jpg',
    },
  },
  {
    src: '/images/about-lorong-watu-864.webp',
    srcset: '/images/about-lorong-watu-480.webp 480w, /images/about-lorong-watu-864.webp 864w, /images/about-lorong-watu-1296.webp 1296w',
    width: 864,
    height: 720,
    alt: 'Cahaya matahari menyinari Air Terjun Lorong Watu di antara tebing berbatu',
    title: 'Aliran air di hutan tropis',
    text: 'Di Kemumu, Bengkulu Utara, Air Terjun Lorong Watu mengalir di sela tebing di kaki Bukit Barisan.',
    credit: {
      author: 'RahmadHimawan Photography',
      source: 'https://commons.wikimedia.org/wiki/File:Air_Terjun_di_Hutan_Tropis_Indonesia.jpg',
    },
  },
]
const count = slides.length

const root = ref<HTMLElement>()
const active = ref(0)
const paused = ref(false)
const inView = ref(true)
const fanned = ref(false)
// The card that is flying between the front and the back of the stack.
const motion = ref<{ slide: number, kind: 'leave' | 'return' }>()
let observer: IntersectionObserver | undefined
let fanTimer: ReturnType<typeof setTimeout> | undefined
let swipeStart: number | undefined

function position(index: number) {
  const offset = (index - active.value + count) % count
  if (offset === 0) return 'front'
  if (offset === 1) return 'next'
  if (offset === count - 1) return 'previous'
  return 'hidden'
}

function show(target: number) {
  if (target === active.value) return
  const step = (target - active.value + count) % count
  // Animate neighboring cards. A jump to a hidden card updates the stack directly.
  if (step === 1) motion.value = { slide: active.value, kind: 'leave' }
  else if (step === count - 1) motion.value = { slide: target, kind: 'return' }
  else motion.value = undefined
  active.value = target
}
const next = () => show((active.value + 1) % count)
const previous = () => show((active.value - 1 + count) % count)

function endMotion(index: number) {
  if (motion.value?.slide === index) motion.value = undefined
}
function startSwipe(event: PointerEvent) { swipeStart = event.clientX }
function endSwipe(event: PointerEvent) {
  if (swipeStart === undefined) return
  const distance = event.clientX - swipeStart
  swipeStart = undefined
  if (Math.abs(distance) < 40) return
  if (distance < 0) next()
  else previous()
}

onMounted(() => {
  // Server HTML shows the cards squared up; they fan out once the page runs.
  fanTimer = setTimeout(() => { fanned.value = true }, 350)
  if (!root.value || !('IntersectionObserver' in window)) return
  observer = new IntersectionObserver(entries => { inView.value = entries.some(entry => entry.isIntersecting) })
  observer.observe(root.value)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  clearTimeout(fanTimer)
})
</script>

<template>
  <section ref="root" class="photo-carousel" :class="{ 'is-paused': paused || !inView, 'is-fanned': fanned }" aria-roledescription="carousel" aria-label="Yang kita jaga bersama">
    <div class="photo-stack" :aria-live="paused ? 'polite' : 'off'" @pointerdown="startSwipe" @pointerup="endSwipe" @pointercancel="swipeStart = undefined">
      <div
        v-for="(slide, index) in slides" :key="slide.src"
        class="photo-card" :class="motion?.slide === index ? `is-${motion.kind}` : ''" :data-position="position(index)"
        role="group" aria-roledescription="slide" :aria-label="`${index + 1} dari ${count}`"
        :aria-hidden="index === active ? undefined : 'true'" :inert="index !== active"
        @animationend.self="endMotion(index)"
      >
        <figure class="photo-content">
          <img
            :src="slide.src" :srcset="slide.srcset" sizes="(min-width: 30rem) 430px, calc(100vw - 62px)"
            :width="slide.width" :height="slide.height" :alt="slide.alt"
            :fetchpriority="index === 0 ? 'high' : undefined" :loading="index === 0 ? undefined : 'lazy'"
            decoding="async" draggable="false"
          >
          <figcaption>
            <p class="photo-title">{{ slide.title }}</p>
            <p class="photo-text">{{ slide.text }}</p>
            <p v-if="slide.credit" class="photo-credit">
              Potongan foto: <a :href="slide.credit.source" target="_blank" rel="noopener noreferrer">{{ slide.credit.author }}</a>
              <span class="photo-license"><span aria-hidden="true"> · </span><a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a></span>
            </p>
          </figcaption>
        </figure>
      </div>
    </div>

    <div class="photo-controls">
      <button type="button" class="photo-control" aria-label="Foto sebelumnya" @click="previous">
        <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5" /></svg>
      </button>
      <div class="photo-dots">
        <button v-for="(slide, index) in slides" :key="slide.title" type="button" class="photo-dot" :aria-label="`Tampilkan foto ${index + 1}: ${slide.title}`" :aria-current="index === active ? 'true' : undefined" @click="show(index)">
          <span class="photo-dot-track"><span v-if="index === active" class="photo-dot-fill" @animationend.self="next" /></span>
        </button>
      </div>
      <button type="button" class="photo-control" aria-label="Foto berikutnya" @click="next">
        <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7.5 4.5 5.5 5.5-5.5 5.5" /></svg>
      </button>
      <button type="button" class="photo-control photo-pause" :aria-label="paused ? 'Putar pergantian foto' : 'Jeda pergantian foto'" @click="paused = !paused">
        <svg v-if="paused" viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M6 4.5v11l9-5.5-9-5.5Z" /></svg>
        <svg v-else viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M5.5 4h3v12h-3zM11.5 4h3v12h-3z" /></svg>
      </button>
    </div>
  </section>
</template>

<style scoped>
.photo-carousel {
  --swing: -8%;
  position: relative;
  isolation: isolate;
  justify-self: center;
  width: min(calc(100% - 1.75rem), 27rem);
}

.photo-stack {
  display: grid;
  touch-action: pan-y;
}

.photo-card {
  --x: 0%;
  --y: 0%;
  --turn: 0deg;
  --size: 1;
  grid-area: 1 / 1;
  /* Every card stretches to the tallest one in the stack. Instead of leaving
     empty green below a short caption, the photo grows into that space. */
  display: flex;
  flex-direction: column;
  min-width: 0;
  margin: 0;
  overflow: hidden;
  border: 1px solid #284c3e;
  border-radius: 1.375rem;
  background: #123329;
  box-shadow: 0 1.25rem 2.5rem -1.5rem rgb(18 51 41 / 0.45);
  translate: var(--x) var(--y);
  rotate: var(--turn);
  scale: var(--size);
  transition: translate 600ms ease, rotate 600ms ease, scale 600ms ease;
}

.photo-card[data-position="front"] { z-index: 3; }
.photo-card[data-position="next"] { z-index: 2; }
.photo-card[data-position="previous"] { z-index: 1; }
.photo-card[data-position="hidden"] { visibility: hidden; }

.photo-content {
  display: flex;
  flex: 1;
  flex-direction: column;
  margin: 0;
}

.is-fanned .photo-card[data-position="next"] {
  --x: 6%;
  --y: -4%;
  --turn: 4deg;
  --size: 0.94;
}

.is-fanned .photo-card[data-position="previous"] {
  --x: -6%;
  --y: -5%;
  --turn: -5deg;
  --size: 0.9;
}

.photo-card img {
  display: block;
  width: 100%;
  height: auto;
  flex: 1 0 auto;
  aspect-ratio: 6 / 5;
  object-fit: cover;
  pointer-events: none;
}

.photo-card figcaption {
  padding: clamp(0.875rem, 3vw, 1.375rem);
  transition: opacity 260ms ease;
}

.photo-card:not([data-position="front"]) figcaption { opacity: 0; }

.photo-title {
  color: #f6f8f1;
  font-size: clamp(1.1875rem, 2.6vw, 1.625rem);
  font-weight: 650;
  line-height: 1.18;
  letter-spacing: -0.025em;
}

.photo-text {
  margin-top: 0.4rem;
  color: #e0ebe1;
  font-size: 0.9375rem;
  line-height: 1.5;
}

.photo-credit {
  margin-top: 0.625rem;
  color: #b8d4c5;
  font-size: 0.75rem;
  line-height: 1.5;
}

.photo-credit a {
  text-decoration: underline;
  text-underline-offset: 0.18em;
}

/* Keep the separator and license together so "CC BY-SA 4.0" never splits. */
.photo-license { white-space: nowrap; }

.photo-credit a:hover { color: #fff; }
.photo-credit a:focus-visible { outline-color: #e0ebe1; }

.photo-card.is-leave { animation: photo-leave 650ms cubic-bezier(0.45, 0, 0.2, 1); }
.photo-card.is-return { animation: photo-return 650ms cubic-bezier(0.45, 0, 0.2, 1); }

@keyframes photo-leave {
  0% { z-index: 4; translate: 0 0; rotate: 0deg; scale: 1; }
  45% { z-index: 4; translate: var(--swing) 1%; rotate: -6deg; scale: 0.95; }
  55% { z-index: 0; }
  100% { z-index: 0; translate: var(--x) var(--y); rotate: var(--turn); scale: var(--size); }
}

@keyframes photo-return {
  0% { z-index: 0; translate: -6% -5%; rotate: -5deg; scale: 0.9; }
  45% { z-index: 0; translate: var(--swing) 1%; rotate: -6deg; scale: 0.95; }
  55% { z-index: 4; }
  100% { z-index: 4; translate: 0 0; rotate: 0deg; scale: 1; }
}

.photo-controls {
  position: relative;
  z-index: 5;
  display: flex;
  width: fit-content;
  align-items: center;
  gap: 0.125rem;
  margin: 0.875rem auto 0;
  padding: 0.1875rem;
  border: 1px solid #d5e0d5;
  border-radius: 999px;
  background: #fff;
}

.photo-dots { display: flex; align-items: center; }

.photo-dot, .photo-control {
  display: inline-flex;
  min-width: 1.5rem;
  height: 2.5rem;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  color: #173d32;
}

.photo-control { width: clamp(2.25rem, 9vw, 2.5rem); }
.photo-control:hover { background: #edf3eb; }
.photo-pause { background: #edf3eb; }
.photo-pause:hover { background: #dfeade; }

.photo-dot-track {
  position: relative;
  display: block;
  width: 0.4375rem;
  height: 0.3125rem;
  overflow: hidden;
  border-radius: 999px;
  background: #92a99c;
  transition: width 300ms ease, background-color 300ms ease;
}

.photo-dot:hover .photo-dot-track { background: #688e78; }
.photo-dot[aria-current="true"] { padding-inline: 0.25rem; }
.photo-dot[aria-current="true"] .photo-dot-track { width: 1.5rem; background: #c9d9cd; }

.photo-dot-fill {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: #285c48;
  transform-origin: left;
  animation: photo-progress 8s linear forwards;
}

.photo-carousel.is-paused .photo-dot-fill,
.photo-carousel:has(:focus-visible) .photo-dot-fill {
  animation-play-state: paused;
}

@media (hover: hover) {
  .photo-carousel:hover .photo-dot-fill { animation-play-state: paused; }
}

@keyframes photo-progress { from { scale: 0.12 1; } }

@media (min-width: 64rem) {
  .photo-carousel {
    --swing: -17%;
    justify-self: end;
    width: min(calc(100% - 2.25rem), 27rem);
    margin-right: 1rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .photo-card, .photo-card figcaption, .photo-dot-track { transition: none; }
  .photo-card.is-leave, .photo-card.is-return, .photo-dot-fill { animation: none; }
  .photo-pause { display: none; }
}
</style>
