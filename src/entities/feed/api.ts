import { httpClient, unwrapResponseData } from "@/shared/api";
import { FeedItemModel, normalizeFeedItem } from "./model";

export interface FeedPageResult {
  list: FeedItemModel[];
  total: number;
  current: number;
  size: number;
}

export const fetchFollowFeed = async (params: {
  page?: number;
  size?: number;
  sortType?: number;
  targetUserId?: number | string | null;
}) => {
  const response = await httpClient.get("/feed/list", {
    params: {
      page: params.page ?? 1,
      size: params.size ?? 5,
      pageSize: params.size ?? 5,
      sortType: params.sortType ?? 0,
      ...(params.targetUserId ? { targetUserId: params.targetUserId } : {})
    }
  });

  const data = unwrapResponseData<any>(response) || {};
  const records = Array.isArray(data.list) ? data.list : Array.isArray(data.records) ? data.records : [];
  return {
    list: records.map(normalizeFeedItem),
    total: Number(data.total || 0),
    current: Number(data.current || params.page || 1),
    size: Number(data.size || params.size || 5)
  } as FeedPageResult;
};
