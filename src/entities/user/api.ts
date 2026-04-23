import { httpClient, unwrapResponseData } from "@/shared/api";
import { normalizeEditableProfile, normalizeEditableUploadResult, type EditableProfileModel, type EditableUploadResultModel } from "./model";

export const fetchEditableProfile = async (): Promise<EditableProfileModel> => {
  const response = await httpClient.get("/user/editGet");
  return normalizeEditableProfile(unwrapResponseData<any>(response));
};

export const updateEditableProfile = async (payload: { userId: number | string; nickname: string; signature: string }) => {
  const response = await httpClient.post("/user/updateInfo", payload);
  return unwrapResponseData<any>(response);
};

export const uploadUserAvatar = async (payload: {
  userId: number | string;
  file: File;
}): Promise<EditableUploadResultModel> => {
  const formData = new FormData();
  formData.append("file", payload.file);
  formData.append("userId", String(payload.userId));

  const response = await httpClient.post("/user/upload/avatar", formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });

  return normalizeEditableUploadResult(unwrapResponseData<any>(response));
};

export const uploadUserBackground = async (payload: {
  userId: number | string;
  file: File;
}): Promise<EditableUploadResultModel> => {
  const formData = new FormData();
  formData.append("file", payload.file);
  formData.append("userId", String(payload.userId));

  const response = await httpClient.post("/user/upload/bg", formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });

  return normalizeEditableUploadResult(unwrapResponseData<any>(response));
};

export const fetchCurrentEditableUser = fetchEditableProfile;
export const updateUserInfo = updateEditableProfile;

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
