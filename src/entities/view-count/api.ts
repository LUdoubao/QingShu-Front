import { httpClient, unwrapResponseData } from "@/shared/api";

export interface ViewRecordPayload {
  contentId: number | string;
  fromList?: boolean;
  viewDuration?: number;
  hasInteraction?: boolean;
  author?: boolean;
  ipAddress?: string;
  userAgent?: string;
  userIdentity?: string;
}

export const recordView = async (payload: ViewRecordPayload) => {
  const response = await httpClient.post("/views/record", payload, {
    skipErrorHandler: true
  });
  return unwrapResponseData<boolean>(response);
};

export const getViewCount = async (contentId: number | string) => {
  const response = await httpClient.get(`/views/count/${contentId}`, {
    skipErrorHandler: true
  });
  return unwrapResponseData<number>(response);
};

export const batchGetViewCounts = async (contentIds: Array<number | string>) => {
  const response = await httpClient.post("/views/count/batch", contentIds, {
    skipErrorHandler: true
  });
  return unwrapResponseData<Record<string, number>>(response);
};

export const getViewTrend = async (contentId: number | string, days = 7) => {
  const response = await httpClient.get(`/views/trend/${contentId}`, {
    params: { days },
    skipErrorHandler: true
  });
  return unwrapResponseData<any>(response);
};
