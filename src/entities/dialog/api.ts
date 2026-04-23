import { httpClient, unwrapResponseData } from "@/shared/api";

export const fetchDialogSessions = async (params: Record<string, unknown>) => {
  const response = await httpClient.get("/dialog/session/list", { params });
  return unwrapResponseData<any>(response);
};

export const fetchDialogHistory = async (params: Record<string, unknown>) => {
  const response = await httpClient.get("/dialog/message/history", { params });
  return unwrapResponseData<any>(response);
};
