export interface FavoriteFolderModel {
  id: number | string;
  name: string;
  isDefault?: number | boolean;
  type?: number;
  raw?: any;
}

export const normalizeFavoriteFolder = (raw: any): FavoriteFolderModel => ({
  id: raw?.id,
  name: raw?.name || "",
  isDefault: raw?.isDefault,
  type: raw?.type,
  raw
});
