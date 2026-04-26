<template>
  <DsCard class="quote-feed-card" density="compact">
    <template #header>
      <QuoteMetaCard
        :quote="quote"
        :author="Boolean(quote.original)"
        :show-follow="Boolean(currentUserId && String(currentUserId) !== String(quote.createdId))"
        :follow-loading="followLoading"
        :created-time="formatDateTime(quote.createdTime)"
        :default-avatar="defaultAvatar"
        from-list
        @follow="emit('follow')"
      />
    </template>

    <div class="quote-feed-card__body">
      <div class="quote-feed-card__content-shell" @click="handleOpenDetail">
        <div class="quote-feed-card__content" :class="{ 'quote-feed-card__content--poetry': isPoetry(quote.content) }">
          <div class="quote-feed-card__text-wrap" :class="{ 'quote-feed-card__text-wrap--expanded': expanded }">
            <p class="quote-feed-card__text">{{ quote.content }}</p>
            <div v-if="expandable && !expanded" class="quote-feed-card__fade"></div>
          </div>
        </div>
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

    <div class="quote-feed-card__footer">
      <QuoteActionBar
        :quote="quote"
        :comment-count="quote.commentCount || 0"
        :like-loading="likeLoading"
        :favorite-loading="favoriteLoading"
        :show-comment="showComment"
        :show-share="showShare"
        @like="emit('like')"
        @favorite="emit('favorite')"
        @comment="emit('comment')"
        @share="emit('share')"
      />

      <div class="quote-feed-card__footer-actions">
        <button
          v-if="expandable"
          class="quote-feed-card__text-action"
          type="button"
          :aria-expanded="expanded ? 'true' : 'false'"
          @click.stop="toggleExpanded"
        >
          {{ expanded ? "收起" : "展开全文" }}
        </button>
        <button class="quote-feed-card__detail" type="button" @click="handleOpenDetail">{{ detailLabel }}</button>
      </div>
    </div>
  </DsCard>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { DsCard, DsTag } from "@/design-system";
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
    likeLoading?: boolean;
    favoriteLoading?: boolean;
    defaultAvatar?: string;
    detailLabel?: string;
    showComment?: boolean;
    showShare?: boolean;
  }>(),
  {
    currentUserId: null,
    followLoading: false,
    likeLoading: false,
    favoriteLoading: false,
    defaultAvatar: "/images/default-avatar.jpg",
    detailLabel: "阅读全文",
    showComment: false,
    showShare: false
  }
);

const emit = defineEmits(["openDetail", "like", "favorite", "follow", "openTopic", "comment", "share"]);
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
.quote-feed-card {
  gap: 1rem;
  border-radius: 1rem;
  border-color: color-mix(in srgb, var(--ds-color-border-default) 68%, white);
  background: color-mix(in srgb, var(--ds-color-bg-surface) 98%, white);
  box-shadow:
    0 8px 24px rgba(15, 23, 42, 0.04),
    0 1px 2px rgba(15, 23, 42, 0.04);
  transition:
    transform var(--ds-motion-fast) var(--ds-ease-standard),
    box-shadow var(--ds-motion-fast) var(--ds-ease-standard),
    border-color var(--ds-motion-fast) var(--ds-ease-standard);
}

.quote-feed-card:hover {
  transform: translateY(-1px);
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 16%, var(--ds-color-border-default));
  box-shadow:
    0 14px 32px rgba(15, 23, 42, 0.07),
    0 2px 6px rgba(15, 23, 42, 0.05);
}

.quote-feed-card__body {
  display: grid;
  gap: 0.875rem;
}

.quote-feed-card__content-shell {
  cursor: pointer;
}

.quote-feed-card__content {
  position: relative;
  display: grid;
  gap: 0.75rem;
  padding: 0.25rem 0 0;
}

.quote-feed-card__content::before {
  content: "";
  position: absolute;
  top: 0.375rem;
  left: -0.875rem;
  bottom: 0.375rem;
  width: 3px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--ds-color-brand-primary) 20%, white);
}

.quote-feed-card__content--poetry {
  justify-items: center;
  text-align: center;
}

.quote-feed-card__content--poetry::before {
  left: 50%;
  top: -0.625rem;
  bottom: auto;
  width: 2rem;
  height: 2px;
  transform: translateX(-50%);
}

.quote-feed-card__text-wrap {
  position: relative;
  overflow: hidden;
}

.quote-feed-card__text-wrap--expanded {
  overflow: visible;
}

.quote-feed-card__text {
  margin: 0;
  white-space: pre-wrap;
  color: var(--ds-color-text-primary);
  font-family: var(--ds-font-family-body);
  font-size: clamp(1rem, 1.2vw + 0.8rem, 1.125rem);
  font-weight: var(--ds-font-weight-regular);
  line-height: 1.9;
  letter-spacing: 0;
  transition: max-height var(--ds-motion-normal) var(--ds-ease-standard);
  max-height: none;
}

.quote-feed-card__content--poetry .quote-feed-card__text {
  font-family: var(--ds-font-family-display);
  font-weight: var(--ds-font-weight-medium);
  letter-spacing: var(--ds-letter-spacing-tight);
}

.quote-feed-card__text-wrap:not(.quote-feed-card__text-wrap--expanded) .quote-feed-card__text {
  max-height: 8.75rem;
}

.quote-feed-card__source {
  margin: 0;
  color: var(--ds-color-text-muted);
  font-size: 0.8125rem;
  line-height: 1.6;
}

.quote-feed-card__fade {
  position: absolute;
  inset-inline: 0;
  bottom: 0;
  height: 4rem;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, var(--ds-color-bg-surface) 100%);
  pointer-events: none;
}

.quote-feed-card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.quote-feed-card__tag,
.quote-feed-card__topic {
  display: inline-flex;
  align-items: center;
  min-height: 1.875rem;
}

.quote-feed-card__topic {
  padding: 0 0.75rem;
  border: 1px solid color-mix(in srgb, var(--ds-color-brand-primary) 14%, var(--ds-color-border-default));
  border-radius: var(--ds-radius-pill);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 6%, white);
  cursor: pointer;
  color: var(--ds-color-brand-primary);
  font-size: 0.8125rem;
  transition:
    transform var(--ds-motion-fast) var(--ds-ease-standard),
    background-color var(--ds-motion-fast) var(--ds-ease-standard),
    border-color var(--ds-motion-fast) var(--ds-ease-standard);
}

.quote-feed-card__topic:hover {
  transform: translateY(-1px);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 10%, white);
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 22%, var(--ds-color-border-default));
}

.quote-feed-card__footer {
  display: grid;
  gap: 0.875rem;
  padding-top: 0.875rem;
  border-top: 1px solid color-mix(in srgb, var(--ds-color-border-default) 74%, white);
}

.quote-feed-card__footer-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.625rem;
}

.quote-feed-card__text-action,
.quote-feed-card__detail {
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 0.8125rem;
  font-weight: var(--ds-font-weight-semibold);
}

.quote-feed-card__text-action {
  color: var(--ds-color-text-secondary);
}

.quote-feed-card__detail {
  color: var(--ds-color-brand-primary);
}

@media (max-width: 767px) {
  .quote-feed-card {
    border-radius: 0.875rem;
    box-shadow:
      0 6px 18px rgba(15, 23, 42, 0.05),
      0 1px 2px rgba(15, 23, 42, 0.04);
  }

  .quote-feed-card__content::before {
    left: -0.625rem;
  }

  .quote-feed-card__footer-actions {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
