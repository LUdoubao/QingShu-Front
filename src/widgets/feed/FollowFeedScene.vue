<template>
  <div class="follow-feed-scene">
    <AppTopNav />

    <main class="mx-auto max-w-7xl px-4 py-6" :class="{ 'pb-24': !desktop }">
      <div class="follow-feed-scene__layout" :class="{ 'follow-feed-scene__layout--desktop': desktop }">
        <aside v-if="desktop" class="follow-feed-scene__sidebar">
          <div class="follow-feed-scene__sidebar-card">
            <button class="follow-feed-scene__sidebar-title" type="button" @click="clearFollowingFilter">我的关注</button>
            <div v-if="followingLoading && !followingList.length" class="follow-feed-scene__empty">加载关注列表中...</div>
            <div v-else-if="followingList.length" class="follow-feed-scene__following-list">
              <button
                v-for="user in followingList"
                :key="user.id"
                class="follow-feed-scene__following-item"
                :class="{ 'follow-feed-scene__following-item--active': user.id === activeFollowingUserId }"
                type="button"
                @click="selectFollowingUser(user.id)"
              >
                <img :src="user.avatarUrl || defaultAvatar" alt="用户头像" class="follow-feed-scene__following-avatar" />
                <span>{{ user.nickname || "匿名用户" }}</span>
              </button>
            </div>
            <div v-else class="follow-feed-scene__empty">暂无关注用户</div>
          </div>
        </aside>

        <section class="follow-feed-scene__main">
          <DsCard v-if="currentQuote" class="follow-feed-scene__quote-card">
            <div class="follow-feed-scene__quote-content">
              <p class="follow-feed-scene__quote-text">{{ currentQuote?.content }}</p>
              <p class="follow-feed-scene__quote-source">
                <span v-if="currentQuote?.author">{{ currentQuote.author }}</span>
                <span v-if="currentQuote?.author && currentQuote?.source"> · </span>
                <span v-if="currentQuote?.source">《{{ currentQuote.source }}》</span>
              </p>

              <div v-if="currentQuote?.tags?.length || currentQuote?.topics?.length" class="follow-feed-scene__quote-tags">
                <span v-for="tag in currentQuote?.tags || []" :key="tag.id" class="follow-feed-scene__tag"># {{ tag.name }}</span>
                <span v-for="topic in currentQuote?.topics || []" :key="`topic-${topic.id}`" class="follow-feed-scene__topic"># {{ topic.name }}</span>
              </div>

              <div class="follow-feed-scene__quote-meta">
                <QuoteMetaCard
                  :quote="currentQuote"
                  :author="false"
                  :show-follow="Boolean(currentUserId && currentUserId !== currentQuote?.createdId)"
                  :follow-loading="Boolean(followLoading[currentQuote?.createdId])"
                  :created-time="formatDateTime(activeDynamic?.eventTime || currentQuote?.createdTime)"
                  :default-avatar="defaultAvatar"
                  @follow="toggleFollow(currentQuote)"
                >
                  <template #report>
                    <ReportActionButton
                      targetType="content"
                      :targetInfo="{
                        id: currentQuote?.id,
                        title: currentQuote?.content?.length > 20 ? `${currentQuote.content.slice(0, 20)}...` : currentQuote?.content || '未知内容'
                      }"
                    />
                  </template>
                </QuoteMetaCard>
              </div>

              <div class="follow-feed-scene__quote-actions">
                <QuoteActionBar
                  :quote="currentQuote"
                  :comment-count="totalCommentCount"
                  :favorite-loading="folderLoading"
                  @like="toggleLike"
                  @favorite="handleFavoriteClick"
                  @comment="showComments = true"
                  @share="showShareModal = true"
                />
              </div>
            </div>
          </DsCard>

          <DsCard v-else-if="loadingQuoteDetail" title="加载中">
            <DsSkeleton height="10rem" />
          </DsCard>

          <DsEmptyState v-else title="暂无动态内容" description="去关注更多用户后，这里会出现新的动态内容。" />

          <div class="follow-feed-scene__list-controls">
            <DsButton label="上一条" variant="secondary" :disabled="currentIndex <= 0" @click="loadPrevious" />
            <DsButton label="下一条" variant="secondary" :disabled="!dynamicList.length" @click="loadNext" />
          </div>

          <div class="follow-feed-scene__dynamic-list">
            <button
              v-for="(item, index) in dynamicList"
              :key="item.id"
              class="follow-feed-scene__dynamic-item"
              :class="{ 'follow-feed-scene__dynamic-item--active': index === currentIndex }"
              type="button"
              @click="switchDynamic(index)"
            >
              <img :src="item.actorAvatar || defaultAvatar" alt="用户头像" class="follow-feed-scene__dynamic-avatar" />
              <div class="follow-feed-scene__dynamic-text">
                <div class="follow-feed-scene__dynamic-name">{{ item.actorName || "匿名用户" }}</div>
                <div class="follow-feed-scene__dynamic-summary">{{ item.contentSummary || "查看详情" }}</div>
                <div class="follow-feed-scene__dynamic-time">{{ formatDateTime(item.eventTime) }}</div>
              </div>
            </button>
          </div>

          <div v-if="hasMore" class="follow-feed-scene__load-more">
            <DsButton :label="loading ? '加载中...' : '加载更多动态'" variant="secondary" :disabled="loading" @click="fetchDynamicList(false)" />
          </div>
        </section>

        <aside v-if="desktop" class="follow-feed-scene__comments">
          <DsCard :title="`评论 (${totalCommentCount})`">
            <CommentComposer
              v-model="draftContent"
              :is-reply-mode="isReplyMode"
              :reply-name="replyToUser?.nickname"
              :submitting="submittingComment"
              @submit="submitCommentOrReply()"
              @cancel-reply="resetReplyMode"
            />

            <div class="follow-feed-scene__comments-body">
              <CommentThreadPanel
                :comments="comments"
                :loading="loadingComments"
                :has-more="hasMoreComments"
                :active-user-id="currentUserId"
                @reply="enterReplyMode"
                @like-comment="toggleCommentReaction"
                @like-reply="toggleCommentReaction"
                @load-more-comments="fetchComments()"
                @load-more-replies="loadMoreReplies"
                @delete-comment="removeComment"
                @delete-reply="handleDeleteReply"
              />
            </div>
          </DsCard>
        </aside>
      </div>
    </main>

    <AppBottomNav v-if="!desktop" class="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white" />

    <DsModal :open="!desktop && showComments" :title="`评论 (${totalCommentCount})`" @close="showComments = false">
      <CommentComposer
        v-model="draftContent"
        :is-reply-mode="isReplyMode"
        :reply-name="replyToUser?.nickname"
        :submitting="submittingComment"
        @submit="submitCommentOrReply()"
        @cancel-reply="resetReplyMode"
      />
      <div class="follow-feed-scene__comments-body">
        <CommentThreadPanel
          :comments="comments"
          :loading="loadingComments"
          :has-more="hasMoreComments"
          :active-user-id="currentUserId"
          @reply="enterReplyMode"
          @like-comment="toggleCommentReaction"
          @like-reply="toggleCommentReaction"
          @load-more-comments="fetchComments()"
          @load-more-replies="loadMoreReplies"
          @delete-comment="removeComment"
          @delete-reply="handleDeleteReply"
        />
      </div>
    </DsModal>

    <QuoteShareDialog
      v-if="currentQuote"
      :visible="showShareModal"
      :quote="currentQuote"
      :scene="Scene.HOME"
      @close="showShareModal = false"
    />

    <FavoriteFolderPanel
      ref="favoriteRef"
      :open="showFavoritePanel"
      :folders="favoriteFolders"
      :selected-folder-id="selectedFolderId"
      @close="closeFavoritePanel"
      @selectFolder="handleAddToFolder"
      @createFolder="handleCreateFolderFromPanel"
      @goToFavorites="goToFavorites"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import AppBottomNav from "@/widgets/navigation/AppBottomNav.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import QuoteMetaCard from "@/widgets/quote/QuoteMetaCard.vue";
import QuoteActionBar from "@/widgets/quote/QuoteActionBar.vue";
import CommentComposer from "@/widgets/comment/CommentComposer.vue";
import CommentThreadPanel from "@/widgets/comment/CommentThreadPanel.vue";
import { DsButton, DsCard, DsEmptyState, DsModal, DsSkeleton } from "@/design-system";
import FavoriteFolderPanel from "@/widgets/favorite/FavoriteFolderPanel.vue";
import { useFollowFeedState } from "@/features/feed-detail/useFollowFeedState";
import { useCommentThread } from "@/features/comment-thread/useCommentThread";
import { useQuoteInteraction } from "@/features/quote-interaction/useQuoteInteraction";
import { useFavoriteFolders } from "@/features/favorite/useFavoriteFolders";
import { formatDateTime } from "@/shared/lib/time";
import { Scene } from "@/shared/lib/behavior-tracker";
import ReportActionButton from "@/widgets/report/ReportActionButton.vue";
import QuoteShareDialog from "@/widgets/share/QuoteShareDialog.vue";

const props = defineProps<{
  desktop?: boolean;
}>();

const desktop = Boolean(props.desktop);
const defaultAvatar = "/images/default-avatar.jpg";
const showComments = ref(false);
const showShareModal = ref(false);
const favoriteRef = ref<any>(null);

const {
  dynamicList,
  currentIndex,
  currentQuote,
  loading,
  loadingQuoteDetail,
  hasMore,
  activeFollowingUserId,
  followingList,
  followingLoading,
  fetchDynamicList,
  switchDynamic,
  fetchFollowingList,
  selectFollowingUser,
  clearFollowingFilter,
  loadNext,
  loadPrevious
} = useFollowFeedState();

const {
  currentUserId,
  followLoading,
  syncLikeStatus,
  toggleLike,
  toggleFollow
} = useQuoteInteraction(currentQuote);

const {
  favoriteFolders,
  selectedFolderId,
  folderLoading,
  showFavoritePanel,
  syncFavoriteState,
  handleFavoriteClick,
  addToFolder,
  handleCreateFolder,
  goToFavorites,
  closeFavoritePanel
} = useFavoriteFolders(currentQuote);

const {
  comments,
  totalCommentCount,
  hasMoreComments,
  loadingComments,
  draftContent,
  submitting,
  isReplyMode,
  replyToUser,
  fetchComments,
  loadMoreReplies,
  enterReplyMode,
  resetReplyMode,
  submitCommentOrReply,
  toggleCommentReaction,
  removeComment,
  removeReply
} = useCommentThread(computed(() => currentQuote.value?.id as any));

const activeDynamic = computed(() => dynamicList.value[currentIndex.value] || null);
const submittingComment = computed(() => submitting.value);

const handleAddToFolder = async (folderId: number | string) => {
  await addToFolder(folderId, false);
};

const handleCreateFolderFromPanel = async (folderName: string) => {
  await handleCreateFolder(folderName, favoriteRef);
};

const handleDeleteReply = async (_commentId: number | string, replyId: number | string) => {
  await removeReply(replyId);
};

watch(
  () => currentQuote.value?.id,
  async (id) => {
    if (id) {
      await Promise.all([syncLikeStatus(), syncFavoriteState()]);
    }
  }
);

watch(
  () => showComments.value,
  async (visible) => {
    if (visible && currentQuote.value?.id && !comments.value.length) {
      await fetchComments(true);
    }
  }
);

onMounted(async () => {
  await fetchDynamicList(true);
  if (desktop) {
    await fetchFollowingList(true);
  }
});
</script>

<style scoped>
.follow-feed-scene {
  min-height: 100vh;
  background: var(--ds-color-bg-app);
}

.follow-feed-scene__layout {
  display: grid;
  gap: var(--ds-space-5);
  padding-top: 0;
}

@media (min-width: 1280px) {
  .follow-feed-scene__layout--desktop {
    grid-template-columns: 240px minmax(0, 1fr) 360px;
    align-items: start;
  }
}

.follow-feed-scene__sidebar,
.follow-feed-scene__comments {
  position: sticky;
  top: var(--ds-top-nav-offset);
}

.follow-feed-scene__sidebar-card {
  padding: var(--ds-space-4);
  border: 1px solid var(--ds-color-border-default);
  border-radius: 0;
  background: var(--ds-color-bg-surface);
}

.follow-feed-scene__sidebar-title {
  border: none;
  background: transparent;
  padding: 0;
  font-size: var(--ds-font-size-lg);
  font-weight: 600;
  color: var(--ds-color-text-primary);
  cursor: pointer;
}

.follow-feed-scene__following-list,
.follow-feed-scene__dynamic-list {
  display: grid;
  gap: var(--ds-space-3);
  margin-top: var(--ds-space-4);
}

.follow-feed-scene__following-item,
.follow-feed-scene__dynamic-item {
  display: flex;
  align-items: center;
  gap: var(--ds-space-3);
  width: 100%;
  padding: var(--ds-space-3);
  border: 1px solid var(--ds-color-border-default);
  border-radius: 0;
  background: var(--ds-color-bg-surface);
  text-align: left;
  cursor: pointer;
}

.follow-feed-scene__following-item--active,
.follow-feed-scene__dynamic-item--active {
  border-color: var(--ds-color-brand-primary);
  box-shadow: 0 0 0 1px var(--ds-color-brand-primary);
}

.follow-feed-scene__following-avatar,
.follow-feed-scene__dynamic-avatar {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 999px;
  object-fit: cover;
}

.follow-feed-scene__quote-card {
  margin-bottom: var(--ds-space-5);
}

.follow-feed-scene__quote-content {
  display: grid;
  gap: var(--ds-space-4);
}

.follow-feed-scene__quote-meta {
  min-width: 0;
}

.follow-feed-scene__quote-actions {
  padding-top: var(--ds-space-4);
  border-top: 1px solid color-mix(in srgb, var(--ds-feed-border) 92%, white);
}

.follow-feed-scene__quote-text {
  white-space: pre-wrap;
  font-size: clamp(1.125rem, 2vw, 1.5rem);
  line-height: 1.9;
  color: var(--ds-color-text-primary);
}

.follow-feed-scene__quote-source {
  color: var(--ds-color-text-muted);
  text-align: right;
}

.follow-feed-scene__quote-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-2);
}

.follow-feed-scene__tag,
.follow-feed-scene__topic {
  padding: var(--ds-space-1) var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  background: var(--ds-color-bg-muted);
  color: var(--ds-color-text-secondary);
  font-size: var(--ds-font-size-sm);
}

.follow-feed-scene__topic {
  color: var(--ds-color-info);
}

.follow-feed-scene__list-controls {
  display: flex;
  gap: var(--ds-space-3);
  margin-bottom: var(--ds-space-4);
}

.follow-feed-scene__dynamic-text {
  min-width: 0;
}

.follow-feed-scene__dynamic-name {
  font-weight: 600;
  color: var(--ds-color-text-primary);
}

.follow-feed-scene__dynamic-summary {
  margin-top: var(--ds-space-1);
  color: var(--ds-color-text-secondary);
}

.follow-feed-scene__dynamic-time {
  margin-top: var(--ds-space-1);
  font-size: var(--ds-font-size-sm);
  color: var(--ds-color-text-muted);
}

.follow-feed-scene__comments-body {
  margin-top: var(--ds-space-4);
}

.follow-feed-scene__load-more {
  margin-top: var(--ds-space-4);
  display: flex;
  justify-content: center;
}

.follow-feed-scene__empty {
  margin-top: var(--ds-space-4);
  color: var(--ds-color-text-muted);
  text-align: center;
}

@media (max-width: 1024px) {
  .follow-feed-scene__layout--desktop {
    grid-template-columns: 1fr;
  }

  .follow-feed-scene__sidebar,
  .follow-feed-scene__comments {
    position: static;
  }
}
</style>
