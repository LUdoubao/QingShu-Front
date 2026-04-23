import { httpClient, unwrapResponseData } from "@/shared/api";

export interface LikeEntityStatusResult {
  entityId: string;
  liked: boolean;
  count: number;
}

export const toggleEntityLike = async (payload: Record<string, unknown>) => {
  const response = await httpClient.post("/like/toggle", payload);
  return unwrapResponseData<any>(response);
};

export const fetchLikeStatus = async (payload: { userId: number | string; entities: Array<{ entityType: number; entityId: string }> }) => {
  const response = await httpClient.post("/like/status", payload);
  const data = unwrapResponseData<{ results: LikeEntityStatusResult[] }>(response);
  return data?.results || [];
};
