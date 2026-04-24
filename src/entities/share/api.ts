import { httpClient, unwrapResponseData } from "@/shared/api";

export const createShareLink = async (payload: Record<string, unknown>) => {
  const response = await httpClient.post("/share/links", payload);
  return unwrapResponseData<any>(response);
};

export const fetchShareDetail = async (params: Record<string, unknown>) => {
  const response = await httpClient.get("/public/share/detail", { params });
  return unwrapResponseData<any>(response);
};

export const verifyShareLink = async (params: {
  shareLink: string;
  password: string;
  userId?: number | string | null;
}) => {
  const response = await httpClient.get("/public/share/verify", {
    params: {
      shareLink: params.shareLink,
      password: params.password,
      userId: params.userId ?? undefined
    }
  });

  return unwrapResponseData<any>(response);
};

export const fetchShareLinkByQuoteId = async (quoteId: number | string) => {
  const response = await httpClient.get(`/share/link/${quoteId}`);
  return unwrapResponseData<any>(response);
};
