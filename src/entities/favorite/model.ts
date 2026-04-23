export interface FavoriteFolderModel {
  id: number | string;
  name: string;
  isDefault?: boolean | number;
  orderNum?: number;
  rawData?: any;
}

export interface FavoriteItemModel {
  id: number | string;
  quoteId?: number | string;
  createdTime?: string;
  quote?: any;
  rawData?: any;
}

export const normalizeFavoriteFolder = (folder: any): FavoriteFolderModel => ({
  id: folder?.id,
  name: folder?.name || "",
  isDefault: folder?.isDefault,
  orderNum: folder?.orderNum || 0,
  rawData: folder
});

export const normalizeFavoriteItem = (item: any): FavoriteItemModel => ({
  id: item?.id,
  quoteId: item?.quoteId ?? item?.quote?.id,
  createdTime: item?.createdTime,
  quote: item?.quote || null,
  rawData: item
});
