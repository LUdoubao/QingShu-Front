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
  dynasty?: string;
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

export type QuoteTrendMetric = "views" | "likes" | "comments" | "favorites";
export type QuoteStatusFilterKey = "all" | "auditPass" | "auditWait" | "auditReject" | "offShelf" | "draft" | "block";

export interface QuoteWorkspaceOverviewModel {
  totalArticles: number;
  views: number;
  likes: number;
  comments: number;
  favorites: number;
  rawData?: any;
}

export interface QuoteTrendPointModel {
  date: string;
  views: number;
  likes: number;
  comments: number;
  favorites: number;
  rawData?: any;
}

export interface CreatorQuoteRecordModel {
  id: number | string;
  title: string;
  content: string;
  status: number;
  createdTime?: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  favoriteCount: number;
  rawData?: any;
}

export interface CreatorQuotePageModel {
  records: CreatorQuoteRecordModel[];
  total: number;
  current: number;
  size: number;
  hasMore: boolean;
  rawData?: any;
}

export interface QuoteStatusSummaryModel {
  allCount: number;
  auditPassCount: number;
  auditWaitCount: number;
  auditRejectCount: number;
  offShelfCount: number;
  blockCount: number;
  draftCount: number;
  rawData?: any;
}

export interface QuoteCategoryOptionModel {
  id: number | string;
  name: string;
  rawData?: any;
}

export interface WorkspaceManagedQuoteModel {
  id: number | string;
  title: string;
  content: string;
  author?: string;
  source?: string;
  categoryName?: string;
  createdId?: number | string;
  createdTime?: string;
  original?: number | boolean;
  status: number;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  favoriteCount: number;
  tags: QuoteTagModel[];
  rawData?: any;
}

export interface WorkspaceManagedQuotePageModel {
  records: WorkspaceManagedQuoteModel[];
  total: number;
  current: number;
  size: number;
  pages: number;
  hasMore: boolean;
  rawData?: any;
}

export interface VerifyQuoteRecordModel extends WorkspaceManagedQuoteModel {}

export interface VerifyQuotePageModel {
  records: VerifyQuoteRecordModel[];
  total: number;
  current: number;
  size: number;
  pages: number;
  hasMore: boolean;
  rawData?: any;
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
  dynasty: raw?.dynasty || "",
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
  userInfo: normalizeQuoteUserInfo(raw?.userInfo || raw?.user || {}),
  tags: normalizeTagList(raw?.tags ?? raw?.tagVos),
  topics: normalizeTagList(raw?.topics ?? raw?.topicNameVos ?? raw?.topic),
  raw
});

export const normalizeQuoteWorkspaceOverview = (raw: any): QuoteWorkspaceOverviewModel => ({
  totalArticles: toNumber(raw?.totalArticles ?? raw?.articleCount),
  views: toNumber(raw?.totalViews ?? raw?.views),
  likes: toNumber(raw?.totalLikes ?? raw?.likes),
  comments: toNumber(raw?.totalComments ?? raw?.comments),
  favorites: toNumber(raw?.totalFavorites ?? raw?.favorites),
  rawData: raw
});

export const normalizeQuoteTrendPoint = (raw: any): QuoteTrendPointModel => ({
  date: raw?.date || raw?.day || raw?.statDate || "",
  views: toNumber(raw?.views),
  likes: toNumber(raw?.likes),
  comments: toNumber(raw?.comments),
  favorites: toNumber(raw?.favorites),
  rawData: raw
});

export const normalizeQuoteTrend = (raw: any): QuoteTrendPointModel[] => {
  const list = Array.isArray(raw) ? raw : Array.isArray(raw?.records) ? raw.records : Array.isArray(raw?.list) ? raw.list : [];
  return list.map(normalizeQuoteTrendPoint);
};

export const normalizeCreatorQuoteRecord = (raw: any): CreatorQuoteRecordModel => ({
  id: raw?.id ?? raw?.contentId,
  title: raw?.title || "",
  content: raw?.content || raw?.quoteContent || "",
  status: toNumber(raw?.status),
  createdTime: raw?.createdTime || "",
  viewCount: toNumber(raw?.viewCount ?? raw?.views),
  likeCount: toNumber(raw?.likeCount ?? raw?.likes),
  commentCount: toNumber(raw?.commentCount ?? raw?.comments),
  favoriteCount: toNumber(raw?.favoriteCount ?? raw?.favorites),
  rawData: raw
});

export const normalizeCreatorQuotePage = (
  raw: any,
  options: {
    page?: number;
    size?: number;
  } = {}
): CreatorQuotePageModel => {
  const records = (Array.isArray(raw?.records) ? raw.records : Array.isArray(raw?.list) ? raw.list : []).map(normalizeCreatorQuoteRecord);
  const total = toNumber(raw?.total, records.length);
  const size = toNumber(raw?.size ?? raw?.pageSize ?? options.size, records.length || 0);
  const current = toNumber(raw?.current ?? raw?.pageNo ?? options.page, 1);

  return {
    records,
    total,
    current,
    size,
    hasMore: current * Math.max(size, 1) < total,
    rawData: raw
  };
};

export const normalizeQuoteStatusSummary = (raw: any): QuoteStatusSummaryModel => ({
  allCount: toNumber(raw?.allCount),
  auditPassCount: toNumber(raw?.auditPassCount),
  auditWaitCount: toNumber(raw?.auditWaitCount),
  auditRejectCount: toNumber(raw?.auditRejectCount),
  offShelfCount: toNumber(raw?.offShelfCount),
  blockCount: toNumber(raw?.blockCount ?? raw?.block),
  draftCount: toNumber(raw?.draftCount ?? raw?.draft),
  rawData: raw
});

export const normalizeQuoteCategoryOption = (raw: any): QuoteCategoryOptionModel | null => {
  if (raw == null) return null;

  const id = raw?.id ?? raw?.categoryId ?? raw?.value;
  const name = raw?.name ?? raw?.categoryName ?? raw?.label ?? "";

  if (id == null || !String(name).trim()) return null;

  return {
    id,
    name: String(name).trim(),
    rawData: raw
  };
};

export const normalizeQuoteCategoryOptions = (raw: any): QuoteCategoryOptionModel[] => {
  const list = Array.isArray(raw) ? raw : Array.isArray(raw?.records) ? raw.records : Array.isArray(raw?.list) ? raw.list : [];
  return list
    .map(normalizeQuoteCategoryOption)
    .filter((item): item is QuoteCategoryOptionModel => Boolean(item));
};

export const normalizeWorkspaceManagedQuote = (raw: any): WorkspaceManagedQuoteModel => {
  const source = raw?.quote || raw || {};

  return {
    id: raw?.contentId ?? source?.contentId ?? source?.id ?? raw?.id,
    title: source?.title || raw?.title || "",
    content: source?.content || raw?.content || raw?.quoteContent || "",
    author: source?.author || raw?.author || raw?.authorName || "",
    source: source?.source || raw?.source || "",
    categoryName: source?.categoryName || raw?.categoryName || raw?.category || "",
    createdId: source?.createdId ?? raw?.createdId,
    createdTime: source?.createdTime || raw?.createdTime || "",
    original: source?.original ?? raw?.original ?? 0,
    status: toNumber(source?.status ?? raw?.status),
    viewCount: toNumber(source?.viewCount ?? raw?.viewCount ?? raw?.views),
    likeCount: toNumber(source?.likeCount ?? raw?.likeCount ?? raw?.likes),
    commentCount: toNumber(source?.commentCount ?? raw?.commentCount ?? raw?.comments),
    favoriteCount: toNumber(source?.favoriteCount ?? raw?.favoriteCount ?? raw?.favorites),
    tags: normalizeTagList(source?.tags ?? raw?.tags ?? raw?.tagVos),
    rawData: raw
  };
};

export const normalizeWorkspaceManagedQuotePage = (
  raw: any,
  options: {
    page?: number;
    size?: number;
  } = {}
): WorkspaceManagedQuotePageModel => {
  const records = (Array.isArray(raw?.records) ? raw.records : Array.isArray(raw?.list) ? raw.list : []).map(normalizeWorkspaceManagedQuote);
  const total = toNumber(raw?.total, records.length);
  const size = toNumber(raw?.size ?? raw?.pageSize ?? options.size, records.length || 0);
  const current = toNumber(raw?.current ?? raw?.pageNo ?? options.page, 1);
  const pages = toNumber(raw?.pages, Math.max(1, Math.ceil(total / Math.max(size, 1))));

  return {
    records,
    total,
    current,
    size,
    pages,
    hasMore: current < pages,
    rawData: raw
  };
};

export const normalizeVerifyQuoteRecord = (raw: any): VerifyQuoteRecordModel => normalizeWorkspaceManagedQuote(raw);

export const normalizeVerifyQuotePage = (
  raw: any,
  options: {
    page?: number;
    size?: number;
  } = {}
): VerifyQuotePageModel => {
  const page = normalizeWorkspaceManagedQuotePage(raw, options);

  return {
    records: page.records.map((item) => item as VerifyQuoteRecordModel),
    total: page.total,
    current: page.current,
    size: page.size,
    pages: page.pages,
    hasMore: page.hasMore,
    rawData: page.rawData
  };
};
