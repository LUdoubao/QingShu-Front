<template>
  <DsCard interactive class="quote-feed-card">
    <template #header>
      <QuoteMetaCard
        :quote="quote"
        :author="Boolean(quote.original)"
        :show-follow="Boolean(currentUserId && String(currentUserId) !== String(quote.createdId))"
        :follow-loading="followLoading"
        :created-time="formatDateTime(quote.createdTime)"
        :default-avatar="defaultAvatar"
        @follow="emit('follow')"
      />
    </template>

    <div class="quote-feed-card__body">
      <div class="quote-feed-card__content" :class="{ 'quote-feed-card__content--poetry': isPoetry(quote.content) }">
        <div class="quote-feed-card__text-wrap" :class="{ 'quote-feed-card__text-wrap--expanded': expanded }" @click="handleOpenDetail">
          <p class="quote-feed-card__text">{{ quote.content }}</p>
          <div v-if="expandable && !expanded" class="quote-feed-card__fade"></div>
        </div>
        <button
          v-if="expandable"
          class="quote-feed-card__expand"
          type="button"
          :aria-expanded="expanded ? 'true' : 'false'"
          @click.stop="toggleExpanded"
        >
          {{ expanded ? "收起阅读" : "展开阅读" }}
        </button>
      </div>

      <p v-if="sourceLine" class="quote-feed-card__source">{{ sourceLine }}</p>

      <div v-if="quote.tags.length || quote.topics.length" class="quote-feed-card__tags">
        <DsTag
          v-for="tag in quote.tags"
          :key="`tag-${tag.id}`"
          class="quote-feed-card__tag"
          tone="neutral"
          size="sm"
        >
          # {{ tag.name }}
        </DsTag>
        <button
          v-for="topic in quote.topics"
          :key="`topic-${topic.id}`"
          class="quote-feed-card__topic"
          type="button"
          @click.stop="emit('openTopic', topic.id)"
        >
          # {{ topic.name }}
        </button>
      </div>
    </div>

    <div class="quote-feed-card__actions">
      <QuoteActionBar
        :quote="quote"
        :favorite-loading="favoriteLoading"
        :show-comment="false"
        :show-share="false"
        @like="emit('like')"
        @favorite="emit('favorite')"
      />
      <div class="quote-feed-card__cta-group">
        <DsButton
          v-if="expandable"
          :label="expanded ? '收起' : '展开阅读'"
          variant="secondary"
          size="sm"
          @click="toggleExpanded"
        />
        <DsButton :label="detailLabel" variant="ghost" size="sm" @click="handleOpenDetail" />
      </div>
    </div>
  </DsCard>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { DsButton, DsCard, DsTag } from "@/design-system";
import type { QuoteFeedItemModel } from "@/entities/quote/model";
import { isPoetry } from "@/shared/lib/quote-format";
import { formatDateTime } from "@/shared/lib/time";
import QuoteMetaCard from "@/widgets/quote/QuoteMetaCard.vue";
import QuoteActionBar from "@/widgets/quote/QuoteActionBar.vue";

const props = withDefaults(
  defineProps<{
    quote: QuoteFeedItemModel;
    currentUserId?: number | string | null;
    followLoading?: boolean;
    favoriteLoading?: boolean;
    defaultAvatar?: string;
    detailLabel?: string;
  }>(),
  {
    currentUserId: null,
    followLoading: false,
    favoriteLoading: false,
    defaultAvatar: "/images/default-avatar.jpg",
    detailLabel: "查看详情"
  }
);

const emit = defineEmits(["openDetail", "like", "favorite", "follow", "openTopic"]);
const expanded = ref(false);

const sourceLine = computed(() => {
  const titleSegment = props.quote.source || (props.quote.title ? `《${props.quote.title}》` : "");
  return [props.quote.dynasty, props.quote.author, titleSegment].filter(Boolean).join(" / ");
});

const expandable = computed(() => {
  const content = props.quote.content || "";
  return content.length > 120 || content.split("\n").length > 4;
});

const handleOpenDetail = () => {
  emit("openDetail");
};

const toggleExpanded = () => {
  expanded.value = !expanded.value;
};
</script>

<style scoped>
.quote-feed-card__body {
  display: grid;
  gap: var(--ds-space-4);
}

.quote-feed-card__content {
  position: relative;
  display: grid;
  gap: var(--ds-space-3);
  padding:
    var(--ds-space-4)
    var(--ds-space-4)
    var(--ds-space-3);
  border-radius: calc(var(--ds-radius-xl) - var(--ds-space-2));
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--ds-color-bg-surface) 90%, white) 0%,
      color-mix(in srgb, var(--ds-color-bg-muted) 52%, white) 100%
    );
  border: 1px solid color-mix(in srgb, var(--ds-color-border-default) 84%, white);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.72);
}

.quote-feed-card__content--poetry {
  justify-items: center;
  text-align: center;
}

.quote-feed-card__text-wrap {
  position: relative;
  overflow: hidden;
  cursor: pointer;
}

.quote-feed-card__text-wrap--expanded {
  overflow: visible;
}

.quote-feed-card__text {
  margin: 0;
  white-space: pre-wrap;
  color: var(--ds-color-text-primary);
  font-family: var(--ds-font-family-display);
  font-size: clamp(1.08rem, 1.85vw, 1.38rem);
  font-weight: var(--ds-font-weight-medium);
  line-height: 1.92;
  letter-spacing: var(--ds-letter-spacing-tight);
  transition: max-height var(--ds-motion-normal) var(--ds-ease-standard);
  max-height: none;
}

.quote-feed-card__text-wrap:not(.quote-feed-card__text-wrap--expanded) .quote-feed-card__text {
  max-height: 9.6rem;
}

.quote-feed-card__source {
  margin: 0;
  color: var(--ds-color-text-muted);
  text-align: right;
  font-size: var(--ds-font-size-sm);
  line-height: var(--ds-line-height-md);
}

.quote-feed-card__fade {
  position: absolute;
  inset-inline: 0;
  bottom: 0;
  height: 4rem;
  background: linear-gradient(180deg, transparent 0%, color-mix(in srgb, var(--ds-color-bg-muted) 88%, white) 100%);
  pointer-events: none;
}

.quote-feed-card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-2);
}

.quote-feed-card__tag,
.quote-feed-card__topic {
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
}

.quote-feed-card__topic {
  padding: 0 var(--ds-space-3);
  border: 1px solid color-mix(in srgb, var(--ds-color-brand-primary) 16%, transparent);
  border-radius: var(--ds-radius-pill);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 8%, white);
  cursor: pointer;
  color: var(--ds-color-brand-primary);
  font-size: var(--ds-font-size-sm);
  transition:
    background-color var(--ds-motion-fast) var(--ds-ease-standard),
    border-color var(--ds-motion-fast) var(--ds-ease-standard),
    transform var(--ds-motion-fast) var(--ds-ease-standard);
}

.quote-feed-card__topic:hover {
  transform: translateY(-1px);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 12%, white);
}

.quote-feed-card__actions {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--ds-space-4);
}

.quote-feed-card__cta-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--ds-space-2);
}

.quote-feed-card__expand {
  justify-self: flex-start;
  border: none;
  background: transparent;
  color: var(--ds-color-brand-primary);
  font-size: var(--ds-font-size-sm);
  font-weight: var(--ds-font-weight-semibold);
  cursor: pointer;
}

@media (max-width: 768px) {
  .quote-feed-card__actions {
    flex-direction: column;
    align-items: stretch;
  }

  .quote-feed-card__cta-group {
    justify-content: flex-start;
  }
}
</style>
