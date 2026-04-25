import { computed, ref, watch, type Ref } from "vue";
import { useRouter } from "vue-router";
import {
  createComment,
  deleteComment,
  deleteReply,
  fetchCommentList,
  fetchCommentReplies,
  toggleCommentLike
} from "@/entities/comment/api";
import type { CommentItemModel, ReplyItemModel } from "@/entities/comment/model";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { showToast } from "@/shared/lib/toast";

export const useCommentThread = (postIdRef: Ref<number | string | null | undefined>, pageSize = 10) => {
  const router = useRouter();
  const { user, authenticated } = useAuthSession();
  const comments = ref<CommentItemModel[]>([]);
  const totalCommentCount = ref(0);
  const commentPage = ref(1);
  const hasMoreComments = ref(true);
  const loadingComments = ref(false);
  const loadingMoreReplies = ref<Record<string | number, boolean>>({});
  const draftContent = ref("");
  const submitting = ref(false);
  const replyToCommentId = ref<number | string | null>(null);
  const replyToReplyId = ref<number | string | null>(null);
  const replyToUser = ref<any>(null);
  const isReplyMode = computed(() => Boolean(replyToCommentId.value));

  const ensureAuthenticated = () => {
    if (authenticated.value) return true;
    showToast("请先登录");
    router.push("/login");
    return false;
  };

  const resetReplyMode = () => {
    replyToCommentId.value = null;
    replyToReplyId.value = null;
    replyToUser.value = null;
  };

  const fetchComments = async (reset = false) => {
    if (!postIdRef.value) return;
    if (loadingComments.value) return;

    if (reset) {
      commentPage.value = 1;
      comments.value = [];
      hasMoreComments.value = true;
    }

    if (!hasMoreComments.value && !reset) return;

    loadingComments.value = true;
    try {
      const page = await fetchCommentList({
        postId: postIdRef.value,
        page: commentPage.value,
        size: pageSize,
        sortType: "time"
      });

      totalCommentCount.value = page.total;
      comments.value = reset ? page.records : [...comments.value, ...page.records];
      hasMoreComments.value = comments.value.length < page.total;
      commentPage.value += 1;
    } catch (error: any) {
      showToast(error?.message || "加载评论失败");
    } finally {
      loadingComments.value = false;
    }
  };

  const loadMoreReplies = async (commentId: number | string) => {
    const target = comments.value.find((comment) => comment.commentId === commentId);
    if (!target) return;

    loadingMoreReplies.value = {
      ...loadingMoreReplies.value,
      [commentId]: true
    };

    try {
      const currentReplyCount = target.replyList?.length || 0;
      const page = Math.floor(currentReplyCount / 5) + 1;
      const data = await fetchCommentReplies({
        commentId,
        page,
        size: 5
      });

      target.replyList = [...(target.replyList || []), ...data.records];
    } catch (error: any) {
      showToast(error?.message || "加载回复失败");
    } finally {
      loadingMoreReplies.value = {
        ...loadingMoreReplies.value,
        [commentId]: false
      };
    }
  };

  const enterReplyMode = (comment: CommentItemModel, reply?: ReplyItemModel) => {
    replyToCommentId.value = comment.commentId;
    replyToReplyId.value = reply?.replyId || null;
    replyToUser.value = reply?.user || comment.user || null;
  };

  const submitCommentOrReply = async (content = draftContent.value.trim()) => {
    if (!content || !postIdRef.value || submitting.value) return false;
    if (!ensureAuthenticated()) return false;

    submitting.value = true;
    try {
      const payload: Record<string, unknown> = {
        content,
        postId: postIdRef.value
      };

      if (replyToCommentId.value) {
        payload.parentId = replyToCommentId.value;
        payload.repliedUserId = replyToUser.value?.id;
      }

      await createComment(payload);
      draftContent.value = "";
      resetReplyMode();
      await fetchComments(true);
      return true;
    } catch (error: any) {
      showToast(error?.message || "评论提交失败");
      return false;
    } finally {
      submitting.value = false;
    }
  };

  const toggleCommentReaction = async (commentId: number | string) => {
    if (!ensureAuthenticated()) return false;

    let targetComment: CommentItemModel | undefined;
    let targetReply: ReplyItemModel | undefined;

    targetComment = comments.value.find((item) => item.commentId === commentId);

    if (targetComment) {
      const previous = Boolean(targetComment.like);
      targetComment.like = !previous;
      targetComment.likeCount = previous ? Math.max(0, (targetComment.likeCount || 0) - 1) : (targetComment.likeCount || 0) + 1;
      try {
        await toggleCommentLike(commentId);
        return true;
      } catch (error: any) {
        targetComment.like = previous;
        targetComment.likeCount = previous ? (targetComment.likeCount || 0) + 1 : Math.max(0, (targetComment.likeCount || 0) - 1);
        showToast(error?.message || "点赞失败");
        return false;
      }
    }

    for (const comment of comments.value) {
      targetReply = comment.replyList?.find((reply) => reply.replyId === commentId);
      if (targetReply) break;
    }

    if (!targetReply) return false;

    const previous = Boolean(targetReply.liked);
    targetReply.liked = !previous;
    targetReply.likeCount = previous ? Math.max(0, (targetReply.likeCount || 0) - 1) : (targetReply.likeCount || 0) + 1;
    try {
      await toggleCommentLike(commentId);
      return true;
    } catch (error: any) {
      targetReply.liked = previous;
      targetReply.likeCount = previous ? (targetReply.likeCount || 0) + 1 : Math.max(0, (targetReply.likeCount || 0) - 1);
      showToast(error?.message || "点赞失败");
      return false;
    }
  };

  const removeComment = async (commentId: number | string) => {
    if (!ensureAuthenticated() || !user.value?.id) return false;
    try {
      await deleteComment({ commentId, userId: user.value.id });
      await fetchComments(true);
      showToast("评论删除成功");
      return true;
    } catch (error: any) {
      showToast(error?.message || "删除评论失败");
      return false;
    }
  };

  const removeReply = async (replyId: number | string) => {
    if (!ensureAuthenticated() || !user.value?.id) return false;
    try {
      await deleteReply({ replyId, userId: user.value.id });
      await fetchComments(true);
      showToast("回复删除成功");
      return true;
    } catch (error: any) {
      showToast(error?.message || "删除回复失败");
      return false;
    }
  };

  watch(
    () => postIdRef.value,
    async (postId) => {
      if (postId) {
        draftContent.value = "";
        resetReplyMode();
        await fetchComments(true);
      } else {
        comments.value = [];
        totalCommentCount.value = 0;
      }
    },
    { immediate: false }
  );

  return {
    comments,
    totalCommentCount,
    hasMoreComments,
    loadingComments,
    loadingMoreReplies,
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
  };
};
