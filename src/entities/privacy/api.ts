import { httpClient, unwrapResponseData } from "@/shared/api";
import { normalizePrivacySettings, PrivacySettingsModel } from "./model";

export const fetchPrivacySettings = async (): Promise<PrivacySettingsModel> => {
  const response = await httpClient.get("/user/privacy/settings");
  return normalizePrivacySettings(unwrapResponseData<any>(response));
};

export const updatePrivacySettings = async (settings: Partial<PrivacySettingsModel>) => {
  const response = await httpClient.post("/user/privacy/update", settings);
  return unwrapResponseData<any>(response);
};

export const checkProfilePermission = async (targetUserId: number | string) => {
  const response = await httpClient.get("/user/privacy/profile", {
    params: { targetUserId }
  });
  return Boolean(unwrapResponseData<any>(response));
};

export const checkWorkPermission = async (targetUserId: number | string, currentUserId: number | string) => {
  const response = await httpClient.get("/user/privacy/work", {
    params: { targetUserId, currentUserId }
  });
  return Boolean(unwrapResponseData<any>(response));
};

export const checkChatPermission = async (targetUserId: number | string, currentUserId: number | string) => {
  const response = await httpClient.get("/user/privacy/chat", {
    params: { targetUserId, currentUserId }
  });
  return Boolean(unwrapResponseData<any>(response));
};
