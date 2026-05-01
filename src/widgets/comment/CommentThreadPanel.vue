<template>
  <div class="comment-thread-panel">
    <div v-if="!comments.length && !loading" class="comment-thread-panel__empty">暂无评论，来抢沙发吧</div>

    <div v-for="comment in comments" :key="comment.commentId" class="comment-thread-panel__item">
      <div class="comment-thread-panel__row">
        <img :src="comment.user?.avatarUrl || defaultAvatar" alt="用户头像" class="comment-thread-panel__avatar" />
        <div class="comment-thread-panel__body">
          <div class="comment-thread-panel__meta">
            <span class="comment-thread-panel__name">{{ comment.user?.nickname || "匿名用户" }}</span>
            <span>{{ formatDateTime(comment.createdTime) }}</span>
          </div>
          <p class="comment-thread-panel__content">{{ comment.content }}</p>
          <div class="comment-thread-panel__actions">
            <button type="button" @click="$emit('reply', comment)">回复</button>
            <button type="button" @click="$emit('like-comment', comment.commentId)">
              {{ comment.like ? "取消赞" : "点赞" }} {{ comment.likeCount || 0 }}
            </button>
            <button
              v-if="activeUserId && String(comment.user?.id) === String(activeUserId)"
              type="button"
              @click="$emit('delete-comment', comment.commentId)"
            >
              删除
            </button>
          </div>

          <div v-if="comment.replyList?.length" class="comment-thread-panel__replies">
            <div v-for="reply in comment.replyList" :key="reply.replyId" class="comment-thread-panel__reply">
              <div class="comment-thread-panel__meta">
                <span class="comment-thread-panel__name">{{ reply.user?.nickname || "匿名用户" }}</span>
                <span v-if="reply.repliedNickname">回复 @{{ reply.repliedNickname }}</span>
                <span>{{ formatDateTime(reply.createdTime) }}</span>
              </div>
              <p class="comment-thread-panel__content">{{ reply.content }}</p>
              <div class="comment-thread-panel__actions">
                <button type="button" @click="$emit('reply', comment, reply)">回复</button>
                <button type="button" @click="$emit('like-reply', reply.replyId)">
                  {{ reply.liked ? "取消赞" : "点赞" }} {{ reply.likeCount || 0 }}
                </button>
                <button
                  v-if="activeUserId && String(reply.user?.id) === String(activeUserId)"
                  type="button"
                  @click="$emit('delete-reply', comment.commentId, reply.replyId)"
                >
                  删除
                </button>
              </div>
            </div>
          </div>

          <button
            v-if="comment.replyCount > (comment.replyList?.length || 0)"
            type="button"
            class="comment-thread-panel__load-more"
            @click="$emit('load-more-replies', comment.commentId)"
          >
            加载更多回复
          </button>
        </div>
      </div>
    </div>

      <div v-if="loading" class="comment-thread-panel__loading">正在加载评论…</div>
    <button v-if="hasMore && !loading" type="button" class="comment-thread-panel__load-more" @click="$emit('load-more-comments')">加载更多评论</button>
  </div>
</template>

<script setup lang="ts">
import { formatDateTime } from "@/shared/lib/time";

defineEmits([
  "delete-comment",
  "delete-reply",
  "like-comment",
  "like-reply",
  "load-more-comments",
  "load-more-replies",
  "reply"
]);

withDefaults(
  defineProps<{
    comments?: Array<any>;
    loading?: boolean;
    hasMore?: boolean;
    activeUserId?: number | string | null;
    defaultAvatar?: string;
  }>(),
  {
    comments: () => [],
    loading: false,
    hasMore: false,
    activeUserId: null,
    defaultAvatar: "/images/default-avatar.jpg"
  }
);
</script>

<style scoped>
.comment-thread-panel {
  display: grid;
  gap: var(--ds-space-4);
}

.comment-thread-panel__item {
  padding-bottom: var(--ds-space-4);
  border-bottom: 1px solid var(--ds-color-border-default);
}

.comment-thread-panel__row {
  display: flex;
  gap: var(--ds-space-3);
}

.comment-thread-panel__avatar {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 999px;
  object-fit: cover;
}

.comment-thread-panel__body {
  flex: 1;
  min-width: 0;
}

.comment-thread-panel__meta,
.comment-thread-panel__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-2);
  font-size: var(--ds-font-size-sm);
  color: var(--ds-color-text-muted);
}

.comment-thread-panel__name {
  font-weight: 600;
  color: var(--ds-color-text-primary);
}

.comment-thread-panel__content {
  margin: var(--ds-space-2) 0;
  white-space: pre-wrap;
  color: var(--ds-color-text-primary);
  line-height: 1.7;
}

.comment-thread-panel__actions button,
.comment-thread-panel__load-more {
  border: none;
  background: transparent;
  color: var(--ds-color-brand-secondary);
  cursor: pointer;
  padding: 0;
}

.comment-thread-panel__replies {
  margin-top: var(--ds-space-3);
  display: grid;
  gap: var(--ds-space-3);
  padding-left: var(--ds-space-4);
  border-left: 1px solid color-mix(in srgb, var(--ds-color-brand-secondary) 12%, white);
}

.comment-thread-panel__empty,
.comment-thread-panel__loading {
  color: var(--ds-color-text-muted);
  text-align: center;
}
</style>
