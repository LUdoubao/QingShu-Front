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

export const fetchLikedList = async (params: { userId?: number | string; page?: number; size?: number }) => {
  const response = await httpClient.get("/like/list", {
    params
  });
  const payload = unwrapResponseData<any>(response) || {};
  return {
    records: Array.isArray(payload.records) ? payload.records : [],
    total: Number(payload.total || 0),
    current: Number(payload.current || params.page || 1),
    size: Number(payload.size || params.size || 20)
  };
};
