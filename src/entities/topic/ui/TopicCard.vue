<template>
  <DsCard interactive class="topic-card" @click="emit('open')">
    <div class="topic-card__cover">
      <img :src="coverUrl" :alt="topic.name" @error="handleImgError" />
      <div class="topic-card__cover-overlay"></div>
      <span v-if="topic.isRecommend === 1" class="topic-card__badge">官方推荐</span>
    </div>

    <div class="topic-card__body">
      <div class="topic-card__copy">
        <h3 class="topic-card__title">#{{ topic.name }}</h3>
        <p class="topic-card__description">
          {{ topic.description || "暂时还没有专题描述。" }}
        </p>
      </div>

      <div class="topic-card__stats">
        <span>{{ formatCount(topic.quoteCount) }} 篇内容</span>
        <span>{{ formatCount(topic.followCount) }} 人关注</span>
        <span>{{ formatCount(topic.viewCount) }} 次浏览</span>
      </div>

      <DsButton
        :label="loading ? '处理中...' : topic.followed ? '已关注' : '关注专题'"
        :variant="topic.followed ? 'secondary' : 'primary'"
        size="sm"
        :disabled="loading"
        @click.stop="emit('toggleFollow')"
      />
    </div>
  </DsCard>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { DsButton, DsCard } from "@/design-system";
import type { TopicListItemModel } from "@/entities/topic/model";

const props = withDefaults(
  defineProps<{
    topic: TopicListItemModel;
    loading?: boolean;
    fallbackCover?: string;
  }>(),
  {
    loading: false,
    fallbackCover: "/images/default-avatar.jpg"
  }
);

const emit = defineEmits(["open", "toggleFollow"]);

const coverUrl = computed(() => props.topic.coverUrl || props.fallbackCover);

const formatCount = (value: number) => {
  if (!value) return "0";
  if (value >= 10000) return `${(value / 10000).toFixed(1)} 万`;
  return String(value);
};

const handleImgError = (event: Event) => {
  const target = event.target as HTMLImageElement;
  target.src = props.fallbackCover;
};
</script>

<style scoped>
.topic-card {
  padding: 0;
  overflow: hidden;
}

.topic-card__cover {
  position: relative;
  aspect-ratio: 16 / 10;
  background: var(--ds-color-bg-muted);
}

.topic-card__cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.topic-card__cover-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0) 18%, rgba(15, 23, 42, 0.34) 100%);
}

.topic-card__badge {
  position: absolute;
  left: var(--ds-space-4);
  top: var(--ds-space-4);
  z-index: 1;
  display: inline-flex;
  align-items: center;
  min-height: 1.9rem;
  padding: 0 var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  background: rgba(255, 255, 255, 0.92);
  color: var(--ds-color-brand-primary);
  font-size: var(--ds-font-size-xs);
  font-weight: 700;
}

.topic-card__body {
  display: grid;
  gap: var(--ds-space-4);
  padding: var(--ds-space-5);
}

.topic-card__copy {
  display: grid;
  gap: var(--ds-space-2);
}

.topic-card__title {
  margin: 0;
  font-size: 1.1rem;
  color: var(--ds-color-text-primary);
}

.topic-card__description {
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  color: var(--ds-color-text-secondary);
  line-height: 1.7;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.topic-card__stats {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-3);
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}
</style>
