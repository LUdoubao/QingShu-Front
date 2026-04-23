import type { QuoteFeedPageModel } from "@/entities/quote/model";

export interface TopicListItemModel {
  id: number | string;
  name: string;
  description: string;
  coverUrl: string;
  quoteCount: number;
  followCount: number;
  viewCount: number;
  isRecommend: number;
  followed: boolean;
  rawData?: any;
}

export interface TopicListPageModel {
  records: TopicListItemModel[];
  total: number;
  current: number;
  size: number;
  hasMore: boolean;
  rawData?: any;
}

export interface TopicDetailModel {
  id: number | string;
  name: string;
  description: string;
  coverUrl: string;
  quoteCount: number;
  followCount: number;
  viewCount: number;
  isRecommend: number;
  followed: boolean;
  rawData?: any;
}

export interface TopicQuoteFeedPageModel extends QuoteFeedPageModel {}

const toNumber = (value: unknown, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const normalizeTopicListItem = (raw: any): TopicListItemModel => ({
  id: raw?.id,
  name: raw?.name || "",
  description: raw?.description || "",
  coverUrl: raw?.coverUrl || raw?.cover || "",
  quoteCount: toNumber(raw?.quoteCount),
  followCount: toNumber(raw?.followCount),
  viewCount: toNumber(raw?.viewCount),
  isRecommend: toNumber(raw?.isRecommend),
  followed: Boolean(raw?.followed),
  rawData: raw
});

export const normalizeTopicListPage = (
  raw: any,
  options: {
    page?: number;
    size?: number;
  } = {}
): TopicListPageModel => {
  const records = (Array.isArray(raw?.records) ? raw.records : Array.isArray(raw?.list) ? raw.list : []).map(normalizeTopicListItem);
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

export const normalizeTopicDetail = (raw: any): TopicDetailModel => ({
  id: raw?.id,
  name: raw?.name || "",
  description: raw?.description || "",
  coverUrl: raw?.coverUrl || raw?.cover || "",
  quoteCount: toNumber(raw?.quoteCount),
  followCount: toNumber(raw?.followCount),
  viewCount: toNumber(raw?.viewCount),
  isRecommend: toNumber(raw?.isRecommend),
  followed: Boolean(raw?.followed),
  rawData: raw
});
