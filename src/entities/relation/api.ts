import { httpClient, unwrapResponseData } from "@/shared/api";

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
