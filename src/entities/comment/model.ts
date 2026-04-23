export interface ReplyItemModel {
  replyId: number | string;
  content: string;
  createdTime?: string;
  liked?: boolean;
  likeCount?: number;
  repliedNickname?: string;
  user?: {
    id?: number | string;
    nickname?: string;
    avatarUrl?: string;
  };
  raw?: any;
}

export interface CommentItemModel {
  commentId: number | string;
  content: string;
  createdTime?: string;
  like?: boolean;
  likeCount?: number;
  replyCount?: number;
  user?: {
    id?: number | string;
    nickname?: string;
    avatarUrl?: string;
  };
  replyList: ReplyItemModel[];
  raw?: any;
}

export const normalizeReply = (raw: any): ReplyItemModel => ({
  replyId: raw?.replyId,
  content: raw?.content || "",
  createdTime: raw?.createdTime,
  liked: Boolean(raw?.liked),
  likeCount: raw?.likeCount || 0,
  repliedNickname: raw?.repliedNickname || "",
  user: raw?.user || {},
  raw
});

export const normalizeComment = (raw: any): CommentItemModel => ({
  commentId: raw?.commentId,
  content: raw?.content || "",
  createdTime: raw?.createdTime,
  like: Boolean(raw?.like),
  likeCount: raw?.likeCount || 0,
  replyCount: raw?.replyCount || 0,
  user: raw?.user || {},
  replyList: Array.isArray(raw?.replyList) ? raw.replyList.map(normalizeReply) : [],
  raw
});
