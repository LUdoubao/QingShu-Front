import { httpClient, unwrapResponseData } from "@/shared/api";
import { normalizeRelationUser } from "./model";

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
  const records = (Array.isArray(payload?.records) ? payload.records : []).map(normalizeRelationUser);
  return {
    records,
    total: Number(payload?.total || records.length),
    current: Number(payload?.current || payload?.pageNo || params?.pageNo || params?.page || 1),
    size: Number(payload?.size || payload?.pageSize || params?.pageSize || params?.size || 20)
  };
};

export const fetchFollowingPage = async (params: Record<string, unknown>) => {
  const payload = await getFollowing(params);
  const records = (Array.isArray(payload?.records) ? payload.records : []).map(normalizeRelationUser);
  return {
    records,
    total: Number(payload?.total || records.length),
    current: Number(payload?.current || payload?.pageNo || params?.pageNo || params?.page || 1),
    size: Number(payload?.size || payload?.pageSize || params?.pageSize || params?.size || 20)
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
