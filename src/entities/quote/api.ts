import { httpClient, unwrapResponseData } from "@/shared/api";
import {
  CreatorQuotePageModel,
  QuoteDetailModel,
  QuoteTagModel,
  QuoteTrendMetric,
  QuoteTrendPointModel,
  QuoteWorkspaceOverviewModel,
  normalizeCreatorQuotePage,
  normalizeQuoteDetail,
  normalizeQuoteFeedPage,
  normalizeQuoteTrend,
  normalizeQuoteWorkspaceOverview
} from "./model";

export const fetchQuoteFeedPage = async (params: {
  page?: number;
  size?: number;
  tagIds?: Array<number | string>;
}) => {
  const response = await httpClient.post("/quote/page", {
    page: params.page ?? 1,
    size: params.size ?? 10,
    ...(params.tagIds?.length ? { tagIds: params.tagIds } : {})
  });
  const payload = unwrapResponseData<any>(response) || {};
  return normalizeQuoteFeedPage(payload, {
    page: params.page ?? 1,
    size: params.size ?? 10
  });
};

export const fetchRecommendQuoteFeed = async (params: {
  userId?: number | string;
  userIdentity?: string;
  scene?: string;
  cursor?: string | number | null;
  size?: number;
}) => {
  const response = await httpClient.get("/recommend/feed", {
    params: {
      userId: params.userId || undefined,
      userIdentity: params.userIdentity || undefined,
      scene: params.scene || "home",
      cursor: params.cursor ?? null,
      size: params.size ?? 20
    }
  });
  const payload = unwrapResponseData<any>(response) || {};
  return normalizeQuoteFeedPage(payload, {
    page: 1,
    size: params.size ?? 20
  });
};

export const fetchQuoteTagOptions = async (keyword = ""): Promise<QuoteTagModel[]> => {
  const response = await httpClient.post("/tag/list", {
    tagName: keyword || undefined
  });
  const payload = unwrapResponseData<any>(response) || [];
  const list = Array.isArray(payload) ? payload : payload?.records || payload?.list || [];
  return list
    .map((item: any) => ({
      id: item?.id ?? item?.tagId ?? item?.value,
      name: item?.name ?? item?.tagName ?? item?.label ?? ""
    }))
    .filter((item: QuoteTagModel) => item.id != null && Boolean(String(item.name).trim()));
};

export const fetchHotRankings = async (params: { type: string; page: number; limit: number }) => {
  const response = await httpClient.get("/like/hot", { params });
  const payload = unwrapResponseData<any>(response);
  return Array.isArray(payload) ? payload[0] : payload;
};

export const createQuote = async (payload: Record<string, unknown>) => {
  const response = await httpClient.post("/quote/create", payload);
  return unwrapResponseData<any>(response);
};

export const updateQuote = async (payload: Record<string, unknown>) => {
  const response = await httpClient.post("/quote/update", payload);
  return unwrapResponseData<any>(response);
};

export const saveQuoteDraft = async (payload: Record<string, unknown>) => {
  const response = await httpClient.post("/quote/saveAsDraft", payload);
  return unwrapResponseData<any>(response);
};

export const fetchQuoteUpdateDetail = async (quoteId: number | string) => {
  const response = await httpClient.get(`/quote/updateDetail/${quoteId}`);
  return unwrapResponseData<any>(response);
};

export const fetchQuoteDetail = async (quoteId: number | string, skipErrorHandler = false) => {
  const response = await httpClient.get(`/quote/detail/${quoteId}`, {
    skipErrorHandler
  });
  return unwrapResponseData<any>(response);
};

export const fetchQuoteDetailModel = async (quoteId: number | string, skipErrorHandler = false): Promise<QuoteDetailModel> =>
  normalizeQuoteDetail(await fetchQuoteDetail(quoteId, skipErrorHandler));

export const fetchQuoteUpdateDetailModel = async (quoteId: number | string): Promise<QuoteDetailModel> =>
  normalizeQuoteDetail(await fetchQuoteUpdateDetail(quoteId));

export const fetchQuoteAiAnalysis = async (payload: Record<string, unknown>) => {
  const response = await httpClient.post("/ai/appreciation", payload);
  return unwrapResponseData<string>(response);
};

export const verifyQuote = async (payload: Record<string, unknown>) => {
  const response = await httpClient.post("/quote/verify", payload);
  return unwrapResponseData<any>(response);
};

export const fetchOriginalQuotes = async (params: {
  userId: number | string;
  page?: number;
  size?: number;
  original?: number;
}) => {
  const response = await httpClient.post("/quote/original", {
    page: params.page ?? 1,
    size: params.size ?? 20,
    userId: params.userId,
    original: params.original ?? 1
  });
  const payload = unwrapResponseData<any>(response) || {};
  return {
    records: Array.isArray(payload.records) ? payload.records.map(normalizeQuoteDetail) : [],
    total: Number(payload.total || 0),
    current: Number(payload.current || params.page || 1),
    size: Number(payload.size || params.size || 20)
  };
};

export const fetchCreatorContentOverview = async (userId?: number | string): Promise<QuoteWorkspaceOverviewModel> => {
  const response = await httpClient.get("/quote/queryContentOverview", {
    params: {
      id: userId || undefined
    }
  });

  return normalizeQuoteWorkspaceOverview(unwrapResponseData<any>(response));
};

export const fetchCreatorContentTrend = async (params: {
  days: number;
  metrics: QuoteTrendMetric[];
  userId?: number | string;
}): Promise<QuoteTrendPointModel[]> => {
  const response = await httpClient.get("/quote/queryContentTrend", {
    params: {
      id: params.userId || undefined,
      days: params.days,
      metrics: params.metrics.join(",")
    }
  });

  return normalizeQuoteTrend(unwrapResponseData<any>(response) || []);
};

export const fetchCreatorQuotePage = async (params: {
  page?: number;
  size?: number;
  original?: number;
  quoteKeyword?: string;
  status?: number;
}): Promise<CreatorQuotePageModel> => {
  const response = await httpClient.post("/quote/queryQuoteData", {
    page: params.page ?? 1,
    size: params.size ?? 5,
    original: params.original,
    quoteKeyword: params.quoteKeyword || undefined,
    status: params.status
  });

  return normalizeCreatorQuotePage(unwrapResponseData<any>(response) || {}, {
    page: params.page ?? 1,
    size: params.size ?? 5
  });
};
