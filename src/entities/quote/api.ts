import { httpClient, unwrapResponseData } from "@/shared/api";
import { QuoteDetailModel, normalizeQuoteDetail } from "./model";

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
