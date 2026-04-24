import type { QuoteTagModel } from "@/entities/quote/model";
import { httpClient, unwrapResponseData } from "@/shared/api";

const normalizeTagOption = (raw: any): QuoteTagModel | null => {
  if (raw == null) return null;

  const id = raw?.id ?? raw?.tagId ?? raw?.value;
  const name = raw?.name ?? raw?.tagName ?? raw?.label ?? "";

  if (id == null || !String(name).trim()) return null;

  return {
    id,
    name: String(name).trim()
  };
};

const normalizeTagOptionList = (raw: any): QuoteTagModel[] => {
  const list = Array.isArray(raw) ? raw : Array.isArray(raw?.records) ? raw.records : Array.isArray(raw?.list) ? raw.list : [];
  return list
    .map(normalizeTagOption)
    .filter((item): item is QuoteTagModel => Boolean(item));
};

export const fetchTagOptions = async (keyword = ""): Promise<QuoteTagModel[]> => {
  const response = await httpClient.post("/tag/list", {
    tagName: keyword || undefined
  });

  return normalizeTagOptionList(unwrapResponseData<any>(response) || []);
};

export const fetchTagOptionsByIds = async (ids: Array<number | string>): Promise<QuoteTagModel[]> => {
  const response = await httpClient.post("/tag/list", { ids });
  return normalizeTagOptionList(unwrapResponseData<any>(response) || []);
};

export const createTagOption = async (name: string): Promise<QuoteTagModel> => {
  const response = await httpClient.post("/tag/create", { name });
  const option = normalizeTagOption(unwrapResponseData<any>(response));

  if (!option) {
    throw new Error("标签创建失败");
  }

  return option;
};
