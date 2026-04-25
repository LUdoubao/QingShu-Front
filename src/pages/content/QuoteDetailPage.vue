<template>
  <div class="quote-detail-page">
    <AppTopNav v-if="!isMobile" class="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm" />

    <header v-else class="sticky top-0 z-30 border-b border-slate-200 bg-white px-4 py-3">
      <div class="flex items-center justify-between gap-3">
        <button class="flex items-center gap-1 text-slate-700" type="button" @click="goBack">
          <i class="iconfont icon-fanhui1 text-lg"></i>
          <span class="text-sm font-medium">返回</span>
        </button>
        <div class="min-w-0 flex-1 text-center">
          <div class="truncate text-sm font-semibold text-slate-900">{{ quote?.userInfo?.nickname || "引文详情" }}</div>
        </div>
        <div class="w-10"></div>
      </div>
    </header>

    <ContentDetailTemplate :wide="true" :page-state="pageState" :state-title="stateTitle" :state-description="stateDescription">
      <main class="mx-auto max-w-7xl px-4 py-6" :class="{ 'pb-32': isMobile }">
        <div class="quote-detail-page__layout">
          <section class="quote-detail-page__main">
            <DsCard v-if="quote">
              <template #header>
                <QuoteMetaCard
                  :quote="quote"
                  :author="isAuthor"
                  :show-follow="Boolean(currentUserId && currentUserId !== quote?.createdId)"
                  :follow-loading="Boolean(followLoading[quote?.createdId])"
                  :created-time="formatDateTime(quote.createdTime)"
                  :default-avatar="defaultAvatar"
                  @follow="toggleFollow(quote)"
                >
                  <template #report>
                    <ReportActionButton
                      targetType="content"
                      :targetInfo="{
                        id: quote?.id,
                        title: quote?.content?.length > 20 ? `${quote.content.slice(0, 20)}...` : quote?.content || '未知内容'
                      }"
                    />
                  </template>
                </QuoteMetaCard>
              </template>

              <div class="quote-detail-page__content">
                <div class="quote-detail-page__content-body" :class="{ 'quote-detail-page__content-body--poetry': isPoetry(quote.content) }">
                  <p class="quote-detail-page__quote-text">{{ quote.content }}</p>
                </div>
                <div class="quote-detail-page__source">
                  <span v-if="quote.author">{{ quote.author }}</span>
                  <span v-if="quote.author && quote.source"> · </span>
                  <span v-if="quote.source">《{{ quote.source }}》</span>
                </div>

                <div v-if="quote.tags.length || quote.topics.length" class="quote-detail-page__tags">
                  <span v-for="tag in quote.tags" :key="tag.id" class="quote-detail-page__tag"># {{ tag.name }}</span>
                  <button
                    v-for="topic in quote.topics"
                    :key="`topic-${topic.id}`"
                    class="quote-detail-page__topic"
                    type="button"
                    @click="showRelatedByTopic(topic.id)"
                  >
                    # {{ topic.name }}
                  </button>
                </div>

                <QuoteActionBar
                  :quote="quote"
                  :comment-count="totalCommentCount"
                  :favorite-loading="folderLoading"
                  @like="toggleLike"
                  @favorite="handleFavoriteClick"
                  @comment="scrollToComments"
                  @share="showShareModal = true"
                />
              </div>
            </DsCard>

            <DsCard class="quote-detail-page__section-card">
              <template #header>
                <div class="quote-detail-page__section-head">
                  <div>
                    <h3 class="quote-detail-page__section-title">AI 解读</h3>
                    <p class="quote-detail-page__section-description">结合内容、作者与体裁生成辅助解读。</p>
                  </div>
                  <DsButton
                    :label="isAiExpanded ? '收起' : '展开'"
                    variant="secondary"
                    size="sm"
                    :busy="aiLoading"
                    @click="toggleAiExpand"
                  />
                </div>
              </template>

              <div v-if="isAiExpanded">
                <div v-if="aiLoading" class="quote-detail-page__loading-state">
                  <DsSkeleton height="1rem" width="60%" />
                  <DsSkeleton height="1rem" width="100%" />
                  <DsSkeleton height="1rem" width="80%" />
                </div>
                <DsStatusBlock
                  v-else-if="aiError"
                  title="获取 AI 解读失败"
                  description="请稍后重试。"
                  tone="danger"
                >
                  <template #action>
                    <DsButton label="重试" size="sm" @click="fetchAiBlock" />
                  </template>
                </DsStatusBlock>
                <div v-else class="quote-detail-page__markdown" :key="renderKey" v-html="renderedMarkdown"></div>
              </div>
            </DsCard>

            <DsCard ref="commentSectionRef" class="quote-detail-page__section-card">
              <template #header>
                <div class="quote-detail-page__section-head">
                  <div>
                    <h3 class="quote-detail-page__section-title">评论</h3>
                    <p class="quote-detail-page__section-description">共 {{ totalCommentCount }} 条评论</p>
                  </div>
                </div>
              </template>

              <CommentComposer
                v-if="!isMobile"
                v-model="draftContent"
                :is-reply-mode="isReplyMode"
                :reply-name="replyToUser?.nickname"
                :submitting="submitting"
                @submit="submitCommentOrReply()"
                @cancel-reply="resetReplyMode"
              />

              <div class="quote-detail-page__comments-body">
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
                  @delete-comment="openDeleteModal('comment', $event)"
                  @delete-reply="(commentId, replyId) => openDeleteModal('reply', commentId, replyId)"
                />
              </div>
            </DsCard>
          </section>

          <aside v-if="!isMobile" class="quote-detail-page__aside">
            <DsCard>
              <template #header>
                <h3 class="quote-detail-page__section-title">分享与收藏</h3>
              </template>
              <p class="quote-detail-page__aside-description">支持公开分享、密码保护或指定用户访问。</p>
              <div class="quote-detail-page__aside-actions">
                <DsButton label="分享内容" @click="showShareModal = true" />
                <DsButton
                  :label="quote?.isFavorited ? '已收藏' : '加入收藏'"
                  variant="secondary"
                  :busy="folderLoading"
                  @click="handleFavoriteClick"
                />
              </div>
            </DsCard>
          </aside>
        </div>
      </main>

      <template #stateAction>
        <DsButton label="重新加载" @click="reloadPage" />
      </template>
    </ContentDetailTemplate>

    <div v-if="isMobile && quote" class="quote-detail-page__mobile-composer">
      <CommentComposer
        v-model="draftContent"
        :is-reply-mode="isReplyMode"
        :reply-name="replyToUser?.nickname"
        :submitting="submitting"
        @submit="submitCommentOrReply()"
        @cancel-reply="resetReplyMode"
      />
    </div>

    <QuoteShareDialog
      v-if="quote"
      :visible="showShareModal"
      :quote="quote"
      :scene="Scene.DETAIL"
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

    <DsModal :open="deleteModal.open" title="删除确认" @close="closeDeleteModal">
      <p class="text-sm text-slate-600">确认删除这条{{ deleteModal.type === "reply" ? "回复" : "评论" }}吗？</p>
      <template #footer>
        <div class="flex w-full justify-end gap-3">
          <DsButton label="取消" variant="secondary" @click="closeDeleteModal" />
          <DsButton label="删除" variant="danger" @click="confirmDelete" />
        </div>
      </template>
    </DsModal>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import QuoteActionBar from "@/widgets/quote/QuoteActionBar.vue";
import QuoteMetaCard from "@/widgets/quote/QuoteMetaCard.vue";
import CommentComposer from "@/widgets/comment/CommentComposer.vue";
import CommentThreadPanel from "@/widgets/comment/CommentThreadPanel.vue";
import { DsButton, DsCard, DsModal, DsSkeleton, DsStatusBlock } from "@/design-system";
import FavoriteFolderPanel from "@/widgets/favorite/FavoriteFolderPanel.vue";
import { useResponsiveDevice } from "@/shared/lib/device";
import { formatDateTime, scrollToPosition } from "@/shared/lib";
import ContentDetailTemplate from "@/widgets/layout/ContentDetailTemplate.vue";
import { useQuoteDetailState } from "@/features/quote-detail/useQuoteDetailState";
import { useQuoteInteraction } from "@/features/quote-interaction/useQuoteInteraction";
import { useFavoriteFolders } from "@/features/favorite/useFavoriteFolders";
import { useCommentThread } from "@/features/comment-thread/useCommentThread";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import ReportActionButton from "@/widgets/report/ReportActionButton.vue";
import QuoteShareDialog from "@/widgets/share/QuoteShareDialog.vue";
import { showToast } from "@/shared/lib/toast";
import { isPoetry } from "@/shared/lib/quote-format";
import { Scene } from "@/shared/lib/behavior-tracker";

const route = useRoute();
const router = useRouter();
const { isMobile } = useResponsiveDevice();
const { user } = useAuthSession();
const quoteId = computed(() => route.params.id as string | undefined);
const { loading, error, quote, aiLoading, aiError, renderKey, renderedMarkdown, fetchQuote, fetchAiAnalysis } = useQuoteDetailState(quoteId);
const { currentUserId, followLoading, syncLikeStatus, toggleLike, toggleFollow } = useQuoteInteraction(quote as any);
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
} = useFavoriteFolders(quote as any);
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
} = useCommentThread(computed(() => quote.value?.id as any));

const defaultAvatar = "/images/default-avatar.jpg";
const showShareModal = ref(false);
const favoriteRef = ref<any>(null);
const commentSectionRef = ref<any>(null);
const isAiExpanded = ref(false);
const deleteModal = ref({
  open: false,
  type: "comment" as "comment" | "reply",
  commentId: null as number | string | null,
  replyId: null as number | string | null
});

const pageState = computed(() => {
  if (loading.value) return "loading";
  if (error.value) return "error";
  if (!quote.value) return "empty";
  return "ready";
});
const stateTitle = computed(() => (error.value ? error.value : "未找到引文内容"));
const stateDescription = computed(() => (error.value ? "请稍后重试" : "该引文可能已被删除或不可见"));
const isAuthor = computed(() => String(currentUserId.value) === String(quote.value?.createdId));

const fetchAiBlock = async () => {
  try {
    await fetchAiAnalysis();
  } catch (requestError: any) {
    showToast(requestError?.message || "获取 AI 解读失败");
  }
};

const toggleAiExpand = async () => {
  isAiExpanded.value = !isAiExpanded.value;
  if (isAiExpanded.value && !renderedMarkdown.value && !aiLoading.value) {
    await fetchAiBlock();
  }
};

const handleAddToFolder = async (folderId: number | string) => {
  await addToFolder(folderId, false);
};

const handleCreateFolderFromPanel = async (folderName: string) => {
  await handleCreateFolder(folderName, favoriteRef);
};

const openDeleteModal = (type: "comment" | "reply", commentId: number | string, replyId?: number | string) => {
  deleteModal.value = {
    open: true,
    type,
    commentId,
    replyId: replyId || null
  };
};

const closeDeleteModal = () => {
  deleteModal.value = {
    open: false,
    type: "comment",
    commentId: null,
    replyId: null
  };
};

const confirmDelete = async () => {
  if (deleteModal.value.type === "comment" && deleteModal.value.commentId != null) {
    await removeComment(deleteModal.value.commentId);
  }

  if (deleteModal.value.type === "reply" && deleteModal.value.replyId != null) {
    await removeReply(deleteModal.value.replyId);
  }

  closeDeleteModal();
};

const scrollToComments = async () => {
  await nextTick();
  const top = commentSectionRef.value?.$el?.getBoundingClientRect?.().top;
  if (typeof top === "number") {
    scrollToPosition(window.scrollY + top - 96);
  }
};

const showRelatedByTopic = (topicId: number | string) => {
  router.push({ path: "/topic/detail/" + topicId });
};

const goBack = () => {
  router.back();
};

const reloadPage = async () => {
  await fetchQuote();
};

watch(
  () => quote.value?.id,
  async (id) => {
    if (id) {
      await Promise.all([syncLikeStatus(), syncFavoriteState()]);
    }
  }
);

onMounted(async () => {
  await fetchQuote();
});
</script>

<style scoped>
.quote-detail-page {
  min-height: 100vh;
  background: var(--ds-color-bg-app);
}

.quote-detail-page__layout {
  display: grid;
  gap: var(--ds-space-5);
}

.quote-detail-page__main {
  min-width: 0;
}

.quote-detail-page__content {
  display: grid;
  gap: var(--ds-space-5);
}

.quote-detail-page__content-body {
  padding-left: var(--ds-space-4);
  border-left: 2px solid var(--ds-color-border-default);
}

.quote-detail-page__content-body--poetry {
  padding-left: 0;
  border-left: none;
}

.quote-detail-page__quote-text {
  white-space: pre-wrap;
  font-size: clamp(1.125rem, 2vw, 1.6rem);
  line-height: 1.9;
  color: var(--ds-color-text-primary);
  text-align: left;
}

.quote-detail-page__content-body--poetry .quote-detail-page__quote-text {
  text-align: center;
}

.quote-detail-page__source {
  text-align: right;
  color: var(--ds-color-text-muted);
}

.quote-detail-page__tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-2);
}

.quote-detail-page__tag,
.quote-detail-page__topic {
  padding: var(--ds-space-1) var(--ds-space-3);
  border: none;
  border-radius: var(--ds-radius-pill);
  background: var(--ds-color-bg-muted);
  color: var(--ds-color-text-secondary);
  font-size: var(--ds-font-size-sm);
}

.quote-detail-page__topic {
  cursor: pointer;
  color: var(--ds-color-info);
}

.quote-detail-page__section-card {
  margin-top: var(--ds-space-5);
}

.quote-detail-page__section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-4);
  width: 100%;
}

.quote-detail-page__section-title {
  margin: 0;
  font-size: var(--ds-font-size-lg);
  font-weight: 700;
  color: var(--ds-color-text-primary);
}

.quote-detail-page__section-description,
.quote-detail-page__aside-description {
  margin: var(--ds-space-1) 0 0;
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}

.quote-detail-page__markdown :deep(p) {
  color: var(--ds-color-text-primary);
  line-height: 1.8;
}

.quote-detail-page__loading-state {
  display: grid;
  gap: var(--ds-space-3);
}

.quote-detail-page__comments-body {
  margin-top: var(--ds-space-4);
}

.quote-detail-page__mobile-composer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
  padding: var(--ds-space-3);
  background: color-mix(in srgb, var(--ds-color-bg-surface) 92%, white);
  border-top: 1px solid var(--ds-color-border-default);
}

.quote-detail-page__aside-actions {
  display: grid;
  gap: var(--ds-space-3);
  margin-top: var(--ds-space-4);
}

@media (min-width: 1024px) {
  .quote-detail-page__layout {
    grid-template-columns: minmax(0, 1fr) 320px;
    align-items: start;
  }

  .quote-detail-page__aside {
    position: sticky;
    top: 5.5rem;
  }
}
</style>
