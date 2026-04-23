<template>
  <DsCard interactive class="topic-card" @click="emit('open')">
    <div class="topic-card__cover">
      <img :src="coverUrl" :alt="topic.name" @error="handleImgError" />
      <span v-if="topic.isRecommend === 1" class="topic-card__badge">官方推荐</span>
    </div>

    <div class="topic-card__body">
      <div>
        <h3 class="topic-card__title">#{{ topic.name }}</h3>
        <p class="topic-card__description">
          {{ topic.description || "暂无话题描述" }}
        </p>
      </div>

      <div class="topic-card__stats">
        <span>{{ formatCount(topic.quoteCount) }} 文案</span>
        <span>{{ formatCount(topic.followCount) }} 关注</span>
        <span>{{ formatCount(topic.viewCount) }} 浏览</span>
      </div>

      <DsButton
        :label="loading ? '处理中...' : topic.followed ? '已关注' : '+ 关注'"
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
  if (value >= 10000) return `${(value / 10000).toFixed(1)}万`;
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
  aspect-ratio: 16 / 9;
  background: var(--ds-color-bg-muted);
}

.topic-card__cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.topic-card__badge {
  position: absolute;
  left: var(--ds-space-4);
  top: var(--ds-space-4);
  padding: 0 var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  background: color-mix(in srgb, var(--ds-color-danger) 92%, white);
  color: var(--ds-color-text-inverse);
  font-size: var(--ds-font-size-xs);
  line-height: 1.8;
}

.topic-card__body {
  display: grid;
  gap: var(--ds-space-4);
  padding: var(--ds-space-5);
}

.topic-card__title {
  margin: 0;
  font-size: var(--ds-font-size-lg);
  color: var(--ds-color-text-primary);
}

.topic-card__description {
  display: -webkit-box;
  margin: var(--ds-space-2) 0 0;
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
