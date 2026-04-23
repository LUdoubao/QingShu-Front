export interface EditableProfileModel {
  id: number | string;
  username: string;
  nickname: string;
  email: string;
  signature: string;
  avatarUrl: string;
  bgUrl: string;
  rawData?: any;
}

export interface EditableUploadResultModel {
  url: string;
  rawData?: any;
}

export const normalizeEditableProfile = (raw: any): EditableProfileModel => ({
  id: raw?.id ?? raw?.userId ?? "",
  username: raw?.username || "",
  nickname: raw?.nickname || "",
  email: raw?.email || "",
  signature: raw?.signature || "",
  avatarUrl: raw?.avatarUrl || "/images/default-avatar.jpg",
  bgUrl: raw?.bgUrl || "/images/default-avatar.jpg",
  rawData: raw
});

export const normalizeEditableUploadResult = (raw: any): EditableUploadResultModel => ({
  url: typeof raw === "string" ? raw : raw?.url || raw?.fileUrl || raw?.path || "",
  rawData: raw
});
