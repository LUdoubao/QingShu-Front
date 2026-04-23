import { httpClient, unwrapResponseData } from "@/shared/api";

export const fetchTopicOptions = async (params: Record<string, unknown>) => {
  const response = await httpClient.post("/topic/selectList", params);
  return unwrapResponseData<any>(response);
};

export const fetchTopicByIds = async (ids: Array<number | string>) => {
  const response = await httpClient.post("/topic/selectList", { ids });
  return unwrapResponseData<any>(response);
};
