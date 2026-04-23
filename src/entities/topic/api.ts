import { normalizeQuoteFeedPage } from "@/entities/quote/model";
import { httpClient, unwrapResponseData } from "@/shared/api";
import { normalizeTopicDetail, normalizeTopicListPage } from "./model";

export const fetchTopicOptions = async (params: Record<string, unknown>) => {
  const response = await httpClient.post("/topic/selectList", params);
  return unwrapResponseData<any>(response);
};

export const fetchTopicByIds = async (ids: Array<number | string>) => {
  const response = await httpClient.post("/topic/selectList", { ids });
  return unwrapResponseData<any>(response);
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
