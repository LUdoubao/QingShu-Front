export interface QuoteTagModel {
  id: number | string;
  name: string;
}

export interface QuoteUserInfoModel {
  id?: number | string;
  nickname?: string;
  avatarUrl?: string;
}

export interface QuoteFeedItemMetrics {
  score?: number;
  hotScore?: number;
  qualityScore?: number;
  freshnessScore?: number;
  recallSource?: string;
}

export interface QuoteFeedItemModel {
  id: number | string;
  content: string;
  title?: string;
  source?: string;
  author?: string;
  dynasty?: string;
  poetryCategory?: string;
  categoryName?: string;
  createdId?: number | string;
  createdTime?: string;
  original?: number | boolean;
  commentCount?: number;
  likeCount?: number;
  favoriteCount?: number;
  isLiked?: boolean;
  isFavorited?: boolean;
  follow?: boolean;
  justLiked?: boolean;
  userInfo?: QuoteUserInfoModel;
  tags: QuoteTagModel[];
  topics: QuoteTagModel[];
  metrics?: QuoteFeedItemMetrics;
  raw?: any;
}

export interface QuoteFeedPageModel {
  records: QuoteFeedItemModel[];
  total: number;
  current: number;
  size: number;
  hasMore: boolean;
  nextCursor?: string | number | null;
  sessionId?: string;
  raw?: any;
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

const toNumber = (value: unknown, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const normalizeTagItem = (raw: any): QuoteTagModel | null => {
  if (raw == null) return null;

  if (typeof raw === "string" || typeof raw === "number") {
    return {
      id: raw,
      name: String(raw)
    };
  }

  const id = raw?.id ?? raw?.tagId ?? raw?.topicId ?? raw?.value ?? raw?.name ?? raw?.tagName ?? raw?.topicName;
  const name = raw?.name ?? raw?.tagName ?? raw?.topicName ?? raw?.label ?? "";

  if (id == null || !String(name).trim()) return null;

  return {
    id,
    name: String(name).trim()
  };
};

const normalizeTagList = (raw: any): QuoteTagModel[] => {
  const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
  return list
    .map(normalizeTagItem)
    .filter((item): item is QuoteTagModel => Boolean(item));
};

export const normalizeQuoteUserInfo = (raw: any): QuoteUserInfoModel => ({
  id: raw?.id ?? raw?.userId ?? raw?.createdId,
  nickname: raw?.nickname || raw?.userName || raw?.username || "",
  avatarUrl: raw?.avatarUrl || raw?.avatar || raw?.userAvatar || ""
});

export const normalizeQuoteFeedItem = (raw: any): QuoteFeedItemModel => {
  const source = raw?.quote || raw || {};
  const userInfo = normalizeQuoteUserInfo(raw?.userInfo || source?.userInfo || raw?.user || source?.user);

  return {
    id: raw?.contentId ?? source?.contentId ?? source?.id ?? raw?.id,
    content: source?.content || raw?.quoteContent || "",
    title: source?.title || raw?.title || "",
    source: source?.source || raw?.source || "",
    author: source?.author || raw?.author || raw?.authorName || "",
    dynasty: source?.dynasty || raw?.dynasty || "",
    poetryCategory: source?.poetryCategory || raw?.poetryCategory || "",
    categoryName: source?.categoryName || raw?.categoryName || "",
    createdId: source?.createdId ?? raw?.createdId ?? userInfo.id ?? raw?.authorId,
    createdTime: source?.createdTime || raw?.createdTime || raw?.eventTime || "",
    original: source?.original ?? raw?.original ?? false,
    commentCount: toNumber(source?.commentCount ?? raw?.commentCount),
    likeCount: toNumber(source?.likeCount ?? raw?.likeCount),
    favoriteCount: toNumber(source?.favoriteCount ?? raw?.favoriteCount),
    isLiked: Boolean(source?.isLiked ?? raw?.isLiked),
    isFavorited: Boolean(source?.isFavorited ?? raw?.isFavorited),
    follow: Boolean(source?.follow ?? raw?.follow),
    userInfo,
    tags: normalizeTagList(source?.tags ?? raw?.tags ?? raw?.tagVos),
    topics: normalizeTagList(source?.topics ?? raw?.topics ?? raw?.topicNameVos ?? source?.topic ?? raw?.topic),
    metrics: {
      score: raw?.score,
      hotScore: raw?.hotScore,
      qualityScore: raw?.qualityScore,
      freshnessScore: raw?.freshnessScore,
      recallSource: raw?.recallSource || ""
    },
    raw
  };
};

export const normalizeQuoteFeedPage = (
  raw: any,
  options: {
    page?: number;
    size?: number;
  } = {}
): QuoteFeedPageModel => {
  const records = (Array.isArray(raw?.records)
    ? raw.records
    : Array.isArray(raw?.list)
      ? raw.list
      : Array.isArray(raw?.items)
        ? raw.items
        : []
  ).map(normalizeQuoteFeedItem);

  const size = toNumber(raw?.size ?? raw?.pageSize ?? options.size, records.length || 0);
  const current = toNumber(raw?.current ?? raw?.pageNo ?? options.page, 1);
  const total = toNumber(raw?.total, records.length);
  const hasMoreFromPayload = typeof raw?.hasMore === "boolean" ? raw.hasMore : null;

  return {
    records,
    total,
    current,
    size,
    hasMore: hasMoreFromPayload ?? current * Math.max(size, 1) < total,
    nextCursor: raw?.nextCursor ?? null,
    sessionId: raw?.sessionId || "",
    raw
  };
};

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
