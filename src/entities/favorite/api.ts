import { httpClient, unwrapResponseData } from "@/shared/api";
import { FavoriteFolderModel, normalizeFavoriteFolder, normalizeFavoriteItem } from "./model";

export const fetchFavoriteFolders = async (params: Record<string, unknown>) => {
  const response = await httpClient.get("/favorite/folder/list", { params });
  const data = unwrapResponseData<any[]>(response) || [];
  return data.map(normalizeFavoriteFolder) as FavoriteFolderModel[];
};

export const addFavorite = async (params: Record<string, unknown>) => {
  const response = await httpClient.post("/favorite/add", null, { params });
  return unwrapResponseData<any>(response);
};

export const removeFavorite = async (params: Record<string, unknown>) => {
  const response = await httpClient.post("/favorite/remove", null, { params });
  return unwrapResponseData<any>(response);
};

export const fetchFavoriteStatus = async (contentIds: Array<number | string>, userId: number | string) => {
  const response = await httpClient.post("/favorite/status", contentIds, {
    params: { userId }
  });

  return unwrapResponseData<Record<string, boolean>>(response) || {};
};

export const fetchFavoriteCounts = async (contentIds: Array<number | string>) => {
  const response = await httpClient.post("/favorite/quote/count", contentIds);
  return unwrapResponseData<Record<string, number>>(response) || {};
};

export const createFavoriteFolder = async (params: { userId: number | string; folderName: string }) => {
  const response = await httpClient.post("/favorite/folder/create", null, {
    params
  });
  return unwrapResponseData<any>(response);
};

export const fetchFavoriteItems = async (params: {
  folderId: number | string;
  page?: number;
  size?: number;
  userId?: number | string;
}) => {
  const response = await httpClient.get("/favorite/list", {
    params
  });
  const payload = unwrapResponseData<any>(response) || {};
  return {
    records: (Array.isArray(payload.records) ? payload.records : []).map(normalizeFavoriteItem),
    total: Number(payload.total || 0),
    current: Number(payload.current || params.page || 1),
    size: Number(payload.size || params.size || 20)
  };
};

export const renameFavoriteFolder = async (folderId: number | string, newName: string) => {
  const response = await httpClient.get(`/favorite/folder/rename/${folderId}`, {
    params: { newName }
  });
  return unwrapResponseData<any>(response);
};

export const fetchFavoriteFolderDetail = async (folderId: number | string) => {
  const response = await httpClient.get("/favorite/folder/detail", {
    params: { folderId }
  });
  const payload = unwrapResponseData<any>(response) || {};

  return {
    id: payload.id ?? folderId,
    name: payload.name || "",
    total: Number(payload.quoteCount ?? payload.itemCount ?? payload.total ?? 0),
    createdTime: payload.createdTime || "",
    userAvatarUrl: payload.avatarUrl || payload.user?.avatarUrl || "/images/default-avatar.jpg",
    userName: payload.nickname || payload.user?.nickname || payload.user?.username || "",
    rawData: payload
  };
};

export const batchDeleteFavoriteItems = async (params: {
  folderId: number | string;
  quoteIds: Array<number | string>;
}) => {
  const response = await httpClient.post("/favorite/batch-delete", {
    folderId: params.folderId,
    quoteIds: params.quoteIds
  });
  return unwrapResponseData<any>(response);
};

export const deleteFavoriteFolder = async (folderId: number | string) => {
  const response = await httpClient.delete(`/favorite/folder/${folderId}`);
  return unwrapResponseData<any>(response);
};
