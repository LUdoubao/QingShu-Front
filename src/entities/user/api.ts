import { httpClient, unwrapResponseData } from "@/shared/api";

export const fetchCurrentEditableUser = async () => {
  const response = await httpClient.get("/user/editGet");
  return unwrapResponseData<any>(response);
};

export const updateUserInfo = async (payload: Record<string, unknown>) => {
  const response = await httpClient.post("/user/updateInfo", payload);
  return unwrapResponseData<any>(response);
};

export const fetchPrivacyProfile = async (targetUserId: number | string) => {
  const response = await httpClient.get("/user/privacy/profile", {
    params: { targetUserId }
  });
  return unwrapResponseData<any>(response);
};

export const fetchUserWithSignature = async (userId: number | string) => {
  const response = await httpClient.get(`/user/getWithSignature/${userId}`);
  return unwrapResponseData<any>(response);
};

export const logoutUser = async () => {
  const response = await httpClient.post("/user/logout");
  return unwrapResponseData<any>(response);
};
