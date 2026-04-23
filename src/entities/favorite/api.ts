import { httpClient, unwrapResponseData } from "@/shared/api";

export const fetchFavoriteFolders = async (params: Record<string, unknown>) => {
  const response = await httpClient.get("/favorite/folder/list", { params });
  return unwrapResponseData<any>(response);
};

export const addFavorite = async (params: Record<string, unknown>) => {
  const response = await httpClient.post("/favorite/add", null, { params });
  return unwrapResponseData<any>(response);
};

export const removeFavorite = async (params: Record<string, unknown>) => {
  const response = await httpClient.post("/favorite/remove", null, { params });
  return unwrapResponseData<any>(response);
};
