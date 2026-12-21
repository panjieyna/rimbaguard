<template>
  <section class="closing-invitation" aria-labelledby="closing-invitation-title">
    <div data-scroll-reveal class="page-container max-w-7xl closing-layout">
      <div>
        <h2 id="closing-invitation-title" class="closing-title">Melihat sesuatu yang janggal di hutan?</h2>
        <p class="closing-description">Ceritakan apa yang Anda lihat. Asisten membantu melengkapi laporan, petugas memeriksa dan menindaklanjutinya.</p>
      </div>
      <div class="closing-actions">
        <NuxtLink to="/report" class="button-primary min-h-13 rounded-full bg-white font-semibold text-forest-900 hover:bg-sage-100 focus-visible:outline-white active:bg-white">Laporkan pengamatan <span aria-hidden="true">↗</span></NuxtLink>
        <NuxtLink to="/about" class="button-secondary min-h-13 rounded-full border-white/60 bg-transparent text-white hover:bg-white/10 focus-visible:outline-white active:bg-white/15">Pelajari cara kerjanya</NuxtLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* No bottom border: the footer below shares this colour and draws the
   hairline, so the invitation and footer read as one closing block. */
.closing-invitation { background: #173D32; padding-block: 3rem 2.5rem; color: white; }
.closing-layout { display: grid; gap: 1.75rem; }
.closing-title { text-wrap: balance; max-width: 36rem; font-size: clamp(1.75rem, 3vw, 2.5rem); line-height: 1.18; font-weight: 600; letter-spacing: -0.03em; }
.closing-description { max-width: 34rem; margin-top: 1rem; font-size: 1rem; line-height: 1.75rem; color: #E2EAE2; }
.closing-actions { display: flex; flex-direction: column; gap: 0.75rem; }

@media (min-width: 40rem) {
  .closing-invitation { padding-block: 4.5rem 3.5rem; }
  .closing-description { font-size: 1.125rem; line-height: 2rem; }
  .closing-actions { flex-direction: row; flex-wrap: wrap; }
}
@media (min-width: 64rem) {
  .closing-layout { grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 3rem; }
}
</style>
