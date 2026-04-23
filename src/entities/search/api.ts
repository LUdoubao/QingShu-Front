import { httpClient, unwrapResponseData } from "@/shared/api";

export interface SearchHistoryItem {
  id?: number | string;
  keyword: string;
}

export interface SearchResultRecord {
  id: number | string;
  content?: string;
  author?: string;
  source?: string;
  categoryName?: string;
  tags?: Array<{ id: number | string; name: string }>;
  createdId?: number | string;
  createdTime?: string;
  follow?: boolean;
  userInfo?: {
    avatarUrl?: string;
    nickname?: string;
  };
}

export interface SearchResultPage {
  total: number;
  records: SearchResultRecord[];
  current: number;
  size: number;
  pages: number;
}

export interface SearchSuggestionRecord {
  type: string;
  typeText: string;
  content: string;
  highlightedContent: Array<{ text: string; highlight: boolean }>;
}

export const fetchSearchResults = async (params: { keyword: string; page?: number; size?: number; type?: string }) => {
  const response = await httpClient.get("/search/results", {
    params: {
      keyword: params.keyword,
      page: params.page ?? 1,
      size: params.size ?? 10,
      type: params.type ?? "quote"
    }
  });

  return unwrapResponseData<SearchResultPage>(response);
};

export const fetchSearchSuggestions = async (keyword: string) => {
  const response = await httpClient.get("/search/suggestions", {
    params: { keyword }
  });

  const payload = unwrapResponseData<any>(response) || {};
  const normalize = (items: any[] = [], type: string, typeText: string) =>
    items.map((item) => ({
      type,
      typeText,
      content: item.content || item.keyword || item.name || "",
      highlightedContent: Array.isArray(item.highlightedContent)
        ? item.highlightedContent
        : [{ text: item.content || item.keyword || item.name || "", highlight: false }]
    }));

  return [
    ...normalize(payload.quotes, "quote", "文案"),
    ...normalize(payload.tags, "tag", "标签"),
    ...normalize(payload.categories, "category", "分类")
  ] as SearchSuggestionRecord[];
};

export const fetchSearchHistory = async () => {
  const response = await httpClient.get("/search/history");
  return unwrapResponseData<SearchHistoryItem[]>(response) || [];
};

export const clearSearchHistory = async () => {
  const response = await httpClient.post("/search/clear");
  unwrapResponseData<boolean>(response);
  return true;
};
