import { httpClient, unwrapResponseData } from "@/shared/api";
import { CommentItemModel, ReplyItemModel, normalizeComment, normalizeReply } from "./model";

export interface CommentPageResult {
  records: CommentItemModel[];
  total: number;
  current: number;
  size: number;
}

export const fetchCommentList = async (params: { postId: number | string; page?: number; size?: number; sortType?: string }) => {
  const response = await httpClient.get("/comment/list", {
    params: {
      postId: params.postId,
      page: params.page ?? 1,
      size: params.size ?? 10,
      sortType: params.sortType ?? "time"
    }
  });

  const data = unwrapResponseData<any>(response) || {};
  return {
    records: Array.isArray(data.records) ? data.records.map(normalizeComment) : [],
    total: Number(data.total || 0),
    current: Number(data.current || params.page || 1),
    size: Number(data.size || params.size || 10)
  } as CommentPageResult;
};

export const fetchCommentReplies = async (params: { commentId: number | string; page?: number; size?: number }) => {
  const response = await httpClient.get("/comment/replies", {
    params: {
      commentId: params.commentId,
      page: params.page ?? 1,
      size: params.size ?? 5
    }
  });

  const data = unwrapResponseData<any>(response) || {};
  return {
    records: Array.isArray(data.records) ? data.records.map(normalizeReply) : [],
    total: Number(data.total || 0),
    current: Number(data.current || params.page || 1),
    size: Number(data.size || params.size || 5)
  };
};

export const createComment = async (payload: Record<string, unknown>) => {
  const response = await httpClient.post("/comment/create", payload);
  return unwrapResponseData<any>(response);
};

export const toggleCommentLike = async (commentId: number | string) => {
  const response = await httpClient.post(`/comment/${commentId}/like`);
  return unwrapResponseData<any>(response);
};

export const deleteComment = async (payload: { commentId: number | string; userId: number | string }) => {
  const response = await httpClient.post("/comment/delete", payload);
  return unwrapResponseData<any>(response);
};

export const deleteReply = async (payload: { replyId: number | string; userId: number | string }) => {
  const response = await httpClient.post("/comment/reply/delete", payload);
  return unwrapResponseData<any>(response);
};
