<template>
  <div class="follow-feed-scene">
    <AppTopNav />

    <section class="follow-feed-scene__shell" :class="{ 'follow-feed-scene__shell--mobile': !desktop }">
      <div class="follow-feed-scene__layout" :class="{ 'follow-feed-scene__layout--desktop': desktop }">
        <aside v-if="desktop" class="follow-feed-scene__sidebar">
          <DsCard title="我的关注" description="选择想优先查看的关注对象。">
            <div v-if="followingLoading && !followingList.length" class="follow-feed-scene__empty">正在加载关注列表…</div>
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
            <template #footer>
              <DsButton label="查看全部关注动态" variant="secondary" @click="clearFollowingFilter" />
            </template>
          </DsCard>
        </aside>

        <main class="follow-feed-scene__main">
          <DsCard class="follow-feed-scene__hero" variant="content">
            <div class="follow-feed-scene__hero-copy">
              <p class="follow-feed-scene__eyebrow">关注动态</p>
              <h1 class="follow-feed-scene__title">关注用户的最新内容</h1>
              <p class="follow-feed-scene__description">
                在同一条阅读链路里查看关注对象的发布、互动和延展内容，保持内容浏览的连续性。
              </p>
            </div>
            <div class="follow-feed-scene__metric-grid">
              <DsMetricCard label="动态数量" :value="`${dynamicList.length}`" />
              <DsMetricCard label="关注人数" :value="`${followingList.length}`" />
              <DsMetricCard label="当前状态" :value="currentQuote ? '可浏览' : '等待内容'" />
            </div>
          </DsCard>

          <DsCard v-if="currentQuote" class="follow-feed-scene__quote-card" variant="content">
            <div class="follow-feed-scene__quote-content">
              <p class="follow-feed-scene__quote-text">{{ currentQuote.content }}</p>
              <p class="follow-feed-scene__quote-source">
                <span v-if="currentQuote.author">{{ currentQuote.author }}</span>
                <span v-if="currentQuote.author && currentQuote.source"> · </span>
                <span v-if="currentQuote.source">《{{ currentQuote.source }}》</span>
              </p>

              <div v-if="currentQuote.tags?.length || currentQuote.topics?.length" class="follow-feed-scene__quote-tags">
                <span v-for="tag in currentQuote.tags || []" :key="tag.id" class="follow-feed-scene__tag"># {{ tag.name }}</span>
                <span v-for="topic in currentQuote.topics || []" :key="`topic-${topic.id}`" class="follow-feed-scene__topic"># {{ topic.name }}</span>
              </div>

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

          <DsCard v-else-if="loadingQuoteDetail" title="正在加载内容">
            <DsSkeleton height="10rem" />
          </DsCard>

          <DsEmptyState
            v-else
            title="暂无动态内容"
            description="去关注更多用户后，这里会出现新的动态内容。"
          />

          <div class="follow-feed-scene__control-row">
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
                <div class="follow-feed-scene__dynamic-summary">{{ item.contentSummary || "打开查看详情" }}</div>
                <div class="follow-feed-scene__dynamic-time">{{ formatDateTime(item.eventTime) }}</div>
              </div>
            </button>
          </div>

          <div v-if="hasMore" class="follow-feed-scene__load-more">
            <DsButton
              :label="loading ? '加载中…' : '加载更多动态'"
              variant="secondary"
              :disabled="loading"
              @click="fetchDynamicList(false)"
            />
          </div>
        </main>

        <aside v-if="desktop" class="follow-feed-scene__comments">
          <DsCard :title="`评论 (${totalCommentCount})`" description="在当前页完成回复和互动。">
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
    </section>

    <AppBottomNav v-if="!desktop" class="follow-feed-scene__bottom-nav" />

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
import { DsButton, DsCard, DsEmptyState, DsMetricCard, DsModal, DsSkeleton } from "@/design-system";
import { useCommentThread } from "@/features/comment-thread/useCommentThread";
import { useFollowFeedState } from "@/features/feed-detail/useFollowFeedState";
import { useFavoriteFolders } from "@/features/favorite/useFavoriteFolders";
import { useQuoteInteraction } from "@/features/quote-interaction/useQuoteInteraction";
import { formatDateTime } from "@/shared/lib/time";
import { Scene } from "@/shared/lib/behavior-tracker";
import CommentComposer from "@/widgets/comment/CommentComposer.vue";
import CommentThreadPanel from "@/widgets/comment/CommentThreadPanel.vue";
import FavoriteFolderPanel from "@/widgets/favorite/FavoriteFolderPanel.vue";
import AppBottomNav from "@/widgets/navigation/AppBottomNav.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import QuoteActionBar from "@/widgets/quote/QuoteActionBar.vue";
import QuoteMetaCard from "@/widgets/quote/QuoteMetaCard.vue";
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

const { currentUserId, followLoading, syncLikeStatus, toggleLike, toggleFollow } = useQuoteInteraction(currentQuote);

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
  background:
    radial-gradient(circle at top left, rgba(255, 94, 111, 0.12), transparent 24rem),
    radial-gradient(circle at top right, rgba(46, 95, 255, 0.08), transparent 28rem),
    var(--ds-color-bg-app);
}

.follow-feed-scene__shell {
  width: min(100%, 86rem);
  margin: 0 auto;
  padding: var(--ds-space-6) var(--ds-space-4);
}

.follow-feed-scene__shell--mobile {
  padding-bottom: 7rem;
}

.follow-feed-scene__layout {
  display: grid;
  gap: var(--ds-space-5);
}

.follow-feed-scene__hero,
.follow-feed-scene__metric-grid,
.follow-feed-scene__quote-content,
.follow-feed-scene__dynamic-list {
  display: grid;
  gap: var(--ds-space-4);
}

.follow-feed-scene__eyebrow {
  margin: 0;
  color: var(--ds-color-brand-primary);
  font-size: var(--ds-font-size-xs);
  font-weight: var(--ds-font-weight-semibold);
  letter-spacing: 0.15em;
  text-transform: uppercase;
}

.follow-feed-scene__title {
  margin: 0;
  font-size: clamp(2rem, 4vw, 2.8rem);
  line-height: 1.05;
  letter-spacing: -0.03em;
}

.follow-feed-scene__description,
.follow-feed-scene__dynamic-summary,
.follow-feed-scene__quote-source {
  margin: 0;
  color: var(--ds-color-text-secondary);
  line-height: 1.75;
}

.follow-feed-scene__metric-grid {
  grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
}

.follow-feed-scene__following-list,
.follow-feed-scene__comments-body {
  display: grid;
  gap: var(--ds-space-3);
}

.follow-feed-scene__following-item,
.follow-feed-scene__dynamic-item {
  display: flex;
  align-items: center;
  gap: var(--ds-space-3);
  width: 100%;
  padding: var(--ds-space-3);
  border: 1px solid color-mix(in srgb, var(--ds-color-border-default) 90%, white);
  border-radius: var(--ds-radius-xl);
  background: rgba(255, 255, 255, 0.78);
  color: var(--ds-color-text-primary);
  text-align: left;
  cursor: pointer;
  transition:
    border-color var(--ds-motion-normal) var(--ds-ease-standard),
    transform var(--ds-motion-fast) var(--ds-ease-standard),
    box-shadow var(--ds-motion-fast) var(--ds-ease-standard);
}

.follow-feed-scene__following-item:hover,
.follow-feed-scene__dynamic-item:hover {
  transform: translateY(-1px);
  border-color: var(--ds-color-border-strong);
  box-shadow: var(--ds-shadow-sm);
}

.follow-feed-scene__following-item--active,
.follow-feed-scene__dynamic-item--active {
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 30%, white);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 8%, white);
}

.follow-feed-scene__following-avatar,
.follow-feed-scene__dynamic-avatar {
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 999px;
  object-fit: cover;
  flex-shrink: 0;
}

.follow-feed-scene__quote-text {
  margin: 0;
  white-space: pre-wrap;
  font-size: clamp(1.15rem, 2vw, 1.55rem);
  line-height: 1.95;
  color: var(--ds-color-text-primary);
}

.follow-feed-scene__quote-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-2);
}

.follow-feed-scene__tag,
.follow-feed-scene__topic {
  display: inline-flex;
  align-items: center;
  min-height: 1.95rem;
  padding: 0 var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  background: color-mix(in srgb, var(--ds-color-bg-muted) 78%, white);
  color: var(--ds-color-text-secondary);
  font-size: var(--ds-font-size-sm);
}

.follow-feed-scene__topic {
  color: var(--ds-color-info);
}

.follow-feed-scene__quote-actions {
  padding-top: var(--ds-space-4);
  border-top: 1px solid color-mix(in srgb, var(--ds-feed-border) 92%, white);
}

.follow-feed-scene__control-row,
.follow-feed-scene__load-more {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-3);
}

.follow-feed-scene__load-more {
  justify-content: center;
}

.follow-feed-scene__dynamic-text {
  min-width: 0;
}

.follow-feed-scene__dynamic-name {
  color: var(--ds-color-text-primary);
  font-weight: var(--ds-font-weight-semibold);
}

.follow-feed-scene__dynamic-time,
.follow-feed-scene__empty {
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}

.follow-feed-scene__bottom-nav {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
}

@media (min-width: 1024px) {
  .follow-feed-scene__layout--desktop {
    grid-template-columns: 18rem minmax(0, 1fr) 22rem;
    align-items: start;
  }

  .follow-feed-scene__sidebar,
  .follow-feed-scene__comments {
    position: sticky;
    top: var(--ds-top-nav-offset);
  }

  .follow-feed-scene__hero {
    grid-template-columns: minmax(0, 1.4fr) minmax(18rem, 1fr);
    align-items: end;
  }
}
</style>
