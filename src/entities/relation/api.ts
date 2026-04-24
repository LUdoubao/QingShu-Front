import { httpClient, unwrapResponseData } from "@/shared/api";
import { normalizeRelationUser } from "./model";

const normalizeRelationPagePayload = (payload: any) => {
  const records = (
    Array.isArray(payload?.records)
      ? payload.records
      : Array.isArray(payload?.list)
        ? payload.list
        : Array.isArray(payload?.items)
          ? payload.items
          : []
  ).map(normalizeRelationUser);

  return {
    records,
    total: Number(payload?.total || payload?.count || records.length),
    current: Number(payload?.current || payload?.pageNo || payload?.page || 1),
    size: Number(payload?.size || payload?.pageSize || payload?.limit || 20)
  };
};

export const followUser = async (targetUserId: number | string) => {
  const response = await httpClient.post(`/user/relations/follow?targetUserId=${Number(targetUserId)}`);
  return unwrapResponseData<any>(response);
};

export const unfollowUser = async (targetUserId: number | string) => {
  const response = await httpClient.post(`/user/relations/unfollow?targetUserId=${Number(targetUserId)}`);
  return unwrapResponseData<any>(response);
};

export const getFollowers = async (params: Record<string, unknown>) => {
  const response = await httpClient.get("/user/relations/followers", { params });
  return unwrapResponseData<any>(response);
};

export const getFollowing = async (params: Record<string, unknown>) => {
  const response = await httpClient.get("/user/relations/following", { params });
  return unwrapResponseData<any>(response);
};

export const fetchFollowerPage = async (params: Record<string, unknown>) => {
  const payload = await getFollowers(params);
  const page = normalizeRelationPagePayload(payload);
  return {
    records: page.records,
    total: page.total,
    current: page.current || Number(params?.pageNo || params?.page || 1),
    size: page.size || Number(params?.pageSize || params?.size || 20)
  };
};

export const fetchFollowingPage = async (params: Record<string, unknown>) => {
  const requestParams = {
    ...params,
    userId: params?.userId ?? params?.targetUserId
  };
  const payload = await getFollowing(requestParams);
  const page = normalizeRelationPagePayload(payload);
  return {
    records: page.records,
    total: page.total,
    current: page.current || Number(params?.pageNo || params?.page || 1),
    size: page.size || Number(params?.pageSize || params?.size || 20)
  };
};

export const checkProfilePermission = async (targetUserId: number | string) => {
  const response = await httpClient.get("/user/privacy/profile", {
    params: { targetUserId }
  });
  return unwrapResponseData<any>(response);
};

export const getRelationCounts = async (userId: number | string) => {
  const response = await httpClient.get(`/user/relations/counts?userId=${userId}`);
  return unwrapResponseData<any>(response);
};

export const getFollowRelationStatus = async (targetUserId: number | string) => {
  const response = await httpClient.get(`/user/relations/existsFollowRelation?targetUserId=${targetUserId}`);
  return unwrapResponseData<any>(response);
};

export const blockUser = async (targetUserId: number | string) => {
  const response = await httpClient.post("/user/block/block", {
    targetUserId
  });
  return unwrapResponseData<any>(response);
};

export const unblockUser = async (targetUserId: number | string) => {
  const response = await httpClient.post("/user/block/unblock", {
    targetUserId
  });
  return unwrapResponseData<any>(response);
};
