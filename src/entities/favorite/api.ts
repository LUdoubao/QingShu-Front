import { httpClient, unwrapResponseData } from "@/shared/api";
import { FavoriteFolderModel, normalizeFavoriteFolder } from "./model";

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
