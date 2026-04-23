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

    <div class="quote-feed-card__body" @click="handleOpenDetail">
      <div class="quote-feed-card__content" :class="{ 'quote-feed-card__content--poetry': isPoetry(quote.content) }">
        <p class="quote-feed-card__text">{{ quote.content }}</p>
      </div>

      <p v-if="sourceLine" class="quote-feed-card__source">{{ sourceLine }}</p>

      <div v-if="quote.tags.length || quote.topics.length" class="quote-feed-card__tags">
        <span v-for="tag in quote.tags" :key="`tag-${tag.id}`" class="quote-feed-card__tag">
          # {{ tag.name }}
        </span>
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
      <DsButton :label="detailLabel" variant="ghost" size="sm" @click="handleOpenDetail" />
    </div>
  </DsCard>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { DsButton, DsCard } from "@/design-system";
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

const sourceLine = computed(() => {
  const titleSegment = props.quote.source || (props.quote.title ? `《${props.quote.title}》` : "");
  return [props.quote.dynasty, props.quote.author, titleSegment].filter(Boolean).join(" / ");
});

const handleOpenDetail = () => {
  emit("openDetail");
};
</script>

<style scoped>
.quote-feed-card__body {
  display: grid;
  gap: var(--ds-space-4);
  cursor: pointer;
}

.quote-feed-card__content {
  padding-left: var(--ds-space-4);
  border-left: 2px solid var(--ds-color-border-default);
}

.quote-feed-card__content--poetry {
  padding-left: 0;
  border-left: none;
}

.quote-feed-card__text {
  margin: 0;
  white-space: pre-wrap;
  color: var(--ds-color-text-primary);
  font-size: clamp(1.05rem, 1.8vw, 1.35rem);
  line-height: 1.9;
}

.quote-feed-card__content--poetry .quote-feed-card__text {
  text-align: center;
}

.quote-feed-card__source {
  margin: 0;
  color: var(--ds-color-text-muted);
  text-align: right;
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
  padding: var(--ds-space-1) var(--ds-space-3);
  border: none;
  border-radius: var(--ds-radius-pill);
  background: var(--ds-color-bg-muted);
  color: var(--ds-color-text-secondary);
  font-size: var(--ds-font-size-sm);
}

.quote-feed-card__topic {
  cursor: pointer;
  color: var(--ds-color-info);
}

.quote-feed-card__actions {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--ds-space-4);
}

@media (max-width: 768px) {
  .quote-feed-card__actions {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
