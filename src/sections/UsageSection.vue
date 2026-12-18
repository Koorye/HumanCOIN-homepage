<script setup lang="ts">
/**
 * Chapter 09 — usage.
 *
 * The two counters a reader can verify: the cumulative download curve from the
 * hubs and the per-tier lists of the repositories that make it up. The
 * affiliation map and the list of documented research use are not here yet;
 * this chapter is exactly the two panels, on one plane, divided by a hairline.
 *
 * The numbers come from `src/data/downloads.json`, a dated snapshot written by
 * `scripts/fetch_downloads.mjs`. The stats API is http-only and sends no CORS
 * headers, so the page never calls it at runtime.
 */
import SectionHead from '@/components/SectionHead.vue'
import RichText from '@/components/RichText.vue'
import DownloadCurve from '@/components/DownloadCurve.vue'
import TopDatasets from '@/components/TopDatasets.vue'
import { USAGE } from '@/content'
import { useI18n } from '@/composables/useI18n'
import snapshotJson from '@/data/downloads.json'

const { t } = useI18n()
const updated = (snapshotJson as unknown as { asOf: string }).asOf
</script>

<template>
  <section id="usage" class="section">
    <div class="shell">
      <SectionHead :num="USAGE.num" :kicker="USAGE.kicker" :title="USAGE.title">
        <template #aside>
          <p><RichText :text="t(USAGE.lead)" /></p>
          <p class="usage__stamp">{{ t({ en: 'data as of', zh: '数据截至' }) }} {{ updated }}</p>
        </template>
      </SectionHead>

      <div class="usage__body">
        <div class="usage__grid">
          <DownloadCurve />
          <TopDatasets />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.usage__stamp {
  margin: 0.7rem 0 0;
  font-family: var(--ff-mono);
  /* The shared `.section__aside p` rule sets reading size with !important;
     this line is a caption, not the aside's prose. */
  font-size: var(--fs-tick) !important;
  line-height: 1.4 !important;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ink-mute) !important;
}

.usage__grid {
  display: grid;
  grid-template-columns: minmax(0, 1.02fr) minmax(0, 1fr);
  align-items: stretch;
}

.usage__grid > :first-child {
  padding-right: clamp(0.9rem, 0.7rem + 0.8vw, 1.4rem);
}

.usage__grid > :last-child {
  padding-left: clamp(0.9rem, 0.7rem + 0.8vw, 1.4rem);
  border-left: 1px solid var(--line);
}

@media (max-width: 900px) {
  .usage__grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .usage__grid > :first-child {
    padding-right: 0;
  }

  .usage__grid > :last-child {
    margin-top: 1.3rem;
    padding-top: 1.3rem;
    padding-left: 0;
    border-top: 1px solid var(--line);
    border-left: 0;
  }
}

/* The counters are a dense figure: in the dark theme they sit on the same
   light paper plate as the other instrument panels, while the section head
   stays on the page ground. */
:global(html[data-theme='dark'] .usage__body) {
  --paper: #ffffff;
  --surface: #ffffff;
  --surface-2: #f5f9fc;
  --line: #e9eff5;
  --line-strong: #cad8e3;
  --ink: #14202b;
  --ink-body: #2b3a47;
  --ink-soft: #55666f;
  --ink-mute: #6d7f8c;
  --c-blue: #1f5f96;
  --t-blue: #dfeaf6;
  padding: clamp(1.1rem, 1rem + 0.8vw, 1.6rem);
  border-radius: 14px;
  background: #ffffff;
  color-scheme: light;
}
</style>
