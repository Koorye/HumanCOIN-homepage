<script setup lang="ts">
/**
 * The most-downloaded datasets, one short list per tier.
 *
 * HumanCOIN repository names carry tier, scene, task, side and the whole
 * capture specification; the row keeps only the readable part and leaves the
 * full id in the tooltip and on the hub. All groups share one bar scale, so a
 * shorter bar means a smaller count even across tiers, not merely a lower rank
 * inside its own group. The tier counts come from the same catalogue as the
 * lists.
 */
import { computed } from 'vue'
import { useI18n } from '@/composables/useI18n'
import PanelHead from './PanelHead.vue'
import TierGlyph from './TierGlyph.vue'
import snapshotJson from '@/data/downloads.json'
import type { TierId } from '@/data/fig2'

interface TopRepo {
  repo: string
  source: string
  downloads: number
  url: string
}

interface TierGroup {
  id: TierId
  total: number
  top: TopRepo[]
}

const snapshot = snapshotJson as unknown as { tiers: TierGroup[] }
const { t } = useI18n()

/* One decimal at the compact scale keeps 4.4K and 2.9K distinguishable; the
   trailing .0 is dropped by the formatter, so 41K still reads as 41K. */
const valueFormat = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
})
const compact = (n: number) => valueFormat.format(n)

/**
 * "l3_dining_room_handle_kitchenware_left_1920x1184_30fps_11views_eeg128_emg8"
 * reads better as "dining room handle kitchenware left"; the tier is already
 * the group heading. Resolution, frame rate, view count and sensor kit stay
 * in the tooltip and on the hub; they do not help a reader tell rows apart.
 */
const name = (repo: string) =>
  repo
    .replace(/^HumanCOIN\/l[123]_/, '')
    .replace(/_\d+x\d+_\d+fps_\d+views(?:_eeg\d+)?(?:_emg\d+)?$/, '')
    .replace(/_/g, ' ')

const tierLabel = (group: TierGroup) =>
  t({
    en: `top ${group.top.length} of ${group.total.toLocaleString('en-US')}`,
    zh: `前 ${group.top.length} / 共 ${group.total.toLocaleString('en-US')}`,
  })

/* one scale for all tiers, so the bars remain comparable across groups */
const max = computed(() =>
  Math.max(1, ...snapshot.tiers.flatMap((group) => group.top.map((d) => d.downloads))),
)
</script>

<template>
  <section class="topds">
    <PanelHead
      :label="t({ en: 'Top datasets by tier', zh: '各层级 Top 数据集' })"
      :note="t({ en: 'cumulative', zh: '累计' })"
    />

    <div class="topds__groups">
      <section v-for="group in snapshot.tiers" :key="group.id" class="topds__group">
        <header class="topds__tier">
          <TierGlyph :id="group.id" :w="22" :h="9" />
          <span class="topds__tier-id">{{ group.id }}</span>
          <span class="topds__tier-note">{{ tierLabel(group) }}</span>
        </header>

        <ol class="topds__list">
          <li v-for="d in group.top" :key="d.repo" class="topds__row">
            <a
              class="topds__link"
              :href="d.url"
              target="_blank"
              rel="noopener noreferrer"
              :title="d.repo"
            >
              <span class="topds__name">{{ name(d.repo) }}</span>
              <span class="topds__value">{{ compact(d.downloads) }}</span>
              <span class="topds__track"><i :style="{ width: `${(d.downloads / max) * 100}%` }" /></span>
            </a>
          </li>
        </ol>
      </section>
    </div>
  </section>
</template>

<style scoped>
.topds {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-width: 0;
}

.topds__groups {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  margin-top: 0.25rem;
}

.topds__group {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
}

.topds__group + .topds__group {
  margin-top: 0.55rem;
  padding-top: 0.45rem;
  border-top: 1px solid var(--line);
}

.topds__tier {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0 0 0.12rem;
}

.topds__tier-id {
  font-family: var(--ff-mono);
  font-size: var(--fs-tick);
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--ink);
}

.topds__tier-note {
  margin-left: auto;
  font-family: var(--ff-mono);
  font-size: var(--fs-tick);
  letter-spacing: 0.02em;
  color: var(--ink-mute);
}

.topds__list {
  display: flex;
  flex: 1;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;
}

.topds__row {
  display: flex;
  flex: 1;
  min-height: 0;
}

.topds__row + .topds__row {
  border-top: 1px solid var(--line);
}

.topds__link {
  display: grid;
  flex: 1;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: baseline;
  column-gap: 0.5rem;
  padding: 0.14rem 0 0.16rem;
  text-decoration: none;
  color: inherit;
  align-content: center;
}

.topds__link:hover {
  text-decoration: none;
}

.topds__name {
  overflow: hidden;
  font-family: var(--ff-mono);
  font-size: var(--fs-micro);
  line-height: 1.15;
  letter-spacing: 0.01em;
  color: var(--ink-soft);
  white-space: nowrap;
  text-overflow: ellipsis;
}

.topds__link:hover .topds__name {
  color: var(--ink);
}

.topds__value {
  font-family: var(--ff-mono);
  font-size: var(--fs-micro);
  line-height: 1.15;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}

.topds__track {
  grid-column: 1 / -1;
  display: block;
  height: 2.5px;
  margin-top: 0.16rem;
  background: var(--line);
}

.topds__track i {
  display: block;
  height: 100%;
  background: var(--c-blue);
  opacity: 0.85;
}
</style>
