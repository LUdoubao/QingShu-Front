import { httpClient, unwrapResponseData } from "@/shared/api";
import { BlockedUserModel, normalizeBlockedUser } from "./model";

export const fetchBlockedUserPage = async (params: {
  page?: number;
  size?: number;
}): Promise<{ records: BlockedUserModel[]; total: number; current: number; size: number }> => {
  const response = await httpClient.get("/user/block/list", {
    params
  });
  const payload = unwrapResponseData<any>(response) || {};
  const list = Array.isArray(payload.list) ? payload.list : [];
  const records = list.map(normalizeBlockedUser);

  return {
    records,
    total: Number(payload.total || records.length),
    current: Number(payload.page || params.page || 1),
    size: Number(payload.size || params.size || 10)
  };
};

export const fetchBlockedUserCount = async () => {
  const response = await httpClient.get("/user/block/count");
  return Number(unwrapResponseData<any>(response) || 0);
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
