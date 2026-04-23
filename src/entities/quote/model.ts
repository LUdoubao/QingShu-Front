export interface QuoteTagModel {
  id: number | string;
  name: string;
}

export interface QuoteUserInfoModel {
  id?: number | string;
  nickname?: string;
  avatarUrl?: string;
}

export interface QuoteDetailModel {
  id: number | string;
  content: string;
  title?: string;
  source?: string;
  author?: string;
  createdId?: number | string;
  createdTime?: string;
  original?: number | boolean;
  status?: number;
  likeCount?: number;
  favoriteCount?: number;
  commentCount?: number;
  isLiked?: boolean;
  isFavorited?: boolean;
  follow?: boolean;
  userInfo?: QuoteUserInfoModel;
  tags: QuoteTagModel[];
  topics: QuoteTagModel[];
  raw?: any;
}

export const normalizeQuoteDetail = (raw: any): QuoteDetailModel => ({
  id: raw?.id,
  content: raw?.content || "",
  title: raw?.title || "",
  source: raw?.source || "",
  author: raw?.author || "",
  createdId: raw?.createdId,
  createdTime: raw?.createdTime,
  original: raw?.original,
  status: raw?.status,
  likeCount: raw?.likeCount || 0,
  favoriteCount: raw?.favoriteCount || 0,
  commentCount: raw?.commentCount || 0,
  isLiked: Boolean(raw?.isLiked),
  isFavorited: Boolean(raw?.isFavorited),
  follow: Boolean(raw?.follow),
  userInfo: raw?.userInfo || {},
  tags: Array.isArray(raw?.tags) ? raw.tags : [],
  topics: Array.isArray(raw?.topics) ? raw.topics : raw?.topic ? [raw.topic] : [],
  raw
});
