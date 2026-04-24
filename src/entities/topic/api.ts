import { normalizeQuoteFeedPage } from "@/entities/quote/model";
import type { QuoteTagModel } from "@/entities/quote/model";
import { httpClient, unwrapResponseData } from "@/shared/api";
import { normalizeTopicDetail, normalizeTopicListPage } from "./model";

const normalizeTopicOption = (raw: any): QuoteTagModel | null => {
  if (raw == null) return null;

  const id = raw?.id ?? raw?.topicId ?? raw?.value;
  const name = raw?.name ?? raw?.topicName ?? raw?.label ?? "";

  if (id == null || !String(name).trim()) return null;

  return {
    id,
    name: String(name).trim()
  };
};

const normalizeTopicOptionList = (raw: any): QuoteTagModel[] => {
  const list = Array.isArray(raw) ? raw : Array.isArray(raw?.records) ? raw.records : Array.isArray(raw?.list) ? raw.list : [];
  return list
    .map(normalizeTopicOption)
    .filter((item): item is QuoteTagModel => Boolean(item));
};

export const fetchTopicOptions = async (keyword = ""): Promise<QuoteTagModel[]> => {
  const response = await httpClient.post("/topic/selectList", {
    topicName: keyword || undefined
  });
  return normalizeTopicOptionList(unwrapResponseData<any>(response) || []);
};

export const fetchTopicByIds = async (ids: Array<number | string>): Promise<QuoteTagModel[]> => {
  const response = await httpClient.post("/topic/selectList", { ids });
  return normalizeTopicOptionList(unwrapResponseData<any>(response) || []);
};

export const fetchTopicListPage = async (params: {
  keyword?: string;
  isRecommend?: number;
  page?: number;
  size?: number;
}) => {
  const response = await httpClient.post("/topic/list", {
    keyword: params.keyword || undefined,
    status: 1,
    isRecommend: params.isRecommend,
    page: params.page ?? 1,
    size: params.size ?? 6
  });
  const payload = unwrapResponseData<any>(response) || {};
  return normalizeTopicListPage(payload, {
    page: params.page ?? 1,
    size: params.size ?? 6
  });
};

export const fetchTopicDetailModel = async (topicId: number | string) => {
  const response = await httpClient.get(`/topic/${topicId}`);
  return normalizeTopicDetail(unwrapResponseData<any>(response) || {});
};

export const fetchTopicQuoteFeedPage = async (params: {
  topicId: number | string;
  page?: number;
  size?: number;
}) => {
  const response = await httpClient.post("/topicQuote/list", {
    topicId: params.topicId,
    page: params.page ?? 1,
    size: params.size ?? 10
  });
  const payload = unwrapResponseData<any>(response) || {};
  return normalizeQuoteFeedPage(payload, {
    page: params.page ?? 1,
    size: params.size ?? 10
  });
};

export const followTopic = async (topicId: number | string) => {
  const response = await httpClient.post(`/topic/follow/${topicId}`);
  return unwrapResponseData<any>(response);
};

export const unfollowTopic = async (topicId: number | string) => {
  const response = await httpClient.post(`/topic/unfollow/${topicId}`);
  return unwrapResponseData<any>(response);
};
