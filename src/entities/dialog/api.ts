import { httpClient, unwrapResponseData } from "@/shared/api";
import {
  DialogMessageModel,
  DialogSessionModel,
  normalizeDialogMessage,
  normalizeDialogSession,
  sortDialogSessions
} from "./model";

const toPageResult = <T>(payload: any, records: T[], params: Record<string, unknown>) => ({
  records,
  total: Number(payload?.total ?? records.length),
  current: Number(payload?.current ?? payload?.pageNo ?? payload?.page ?? params?.pageNo ?? params?.page ?? 1),
  size: Number(payload?.size ?? payload?.pageSize ?? params?.pageSize ?? params?.size ?? records.length ?? 10)
});

export const fetchDialogSessions = async (params: Record<string, unknown>) => {
  const response = await httpClient.get("/dialog/session/list", { params });
  return unwrapResponseData<any>(response);
};

export const fetchDialogSessionPage = async (
  params: Record<string, unknown>,
  currentUserId?: number | string | null
): Promise<{ records: DialogSessionModel[]; total: number; current: number; size: number }> => {
  const payload = await fetchDialogSessions(params);
  const recordsSource = Array.isArray(payload?.records) ? payload.records : Array.isArray(payload?.list) ? payload.list : [];
  const records = sortDialogSessions(recordsSource.map((item) => normalizeDialogSession(item)));

  return toPageResult(payload, records, params);
};

export const fetchDialogSessionList = async (params: Record<string, unknown>, currentUserId?: number | string | null) => {
  const page = await fetchDialogSessionPage(params, currentUserId);
  return page.records;
};

export const fetchDialogSessionById = async (
  sessionId: number | string,
  currentUserId?: number | string | null
) => {
  const page = await fetchDialogSessionPage(
    {
      currentSessionId: sessionId,
      pageNo: 1,
      pageSize: 1
    },
    currentUserId
  );

  return page.records.find((item) => String(item.id) === String(sessionId)) || null;
};

export const fetchDialogHistory = async (params: Record<string, unknown>) => {
  const response = await httpClient.get("/dialog/message/history", { params });
  return unwrapResponseData<any>(response);
};

export const fetchDialogHistoryPage = async (
  params: Record<string, unknown>,
  currentUserId?: number | string | null
): Promise<{ records: DialogMessageModel[]; total: number; current: number; size: number }> => {
  const payload = await fetchDialogHistory(params);
  const records = (Array.isArray(payload?.records) ? payload.records : []).map((item) =>
    normalizeDialogMessage(item, currentUserId)
  );

  return toPageResult(payload, records, params);
};

export const fetchDialogUnreadCount = async () => {
  const response = await httpClient.get("/dialog/session/unreadCount/get");
  const payload = unwrapResponseData<any>(response);
  return Number(payload || 0);
};

export const clearAllDialogUnread = async () => {
  const response = await httpClient.post("/dialog/session/unread/clearAll");
  return unwrapResponseData<any>(response);
};

export const createDialogSession = async (payload: Record<string, unknown>) => {
  const response = await httpClient.post("/dialog/session/create", payload);
  const data = unwrapResponseData<any>(response);
  return data?.sessionId ?? data?.id ?? data;
};

export const toggleDialogSessionTop = async (sessionId: number | string, isTop: number) => {
  const response = await httpClient.post("/dialog/session/top", {
    sessionId,
    isTop
  });
  return unwrapResponseData<any>(response);
};

export const markDialogSessionRead = async (sessionId: number | string) => {
  const response = await httpClient.post("/dialog/session/read", { sessionId });
  return unwrapResponseData<any>(response);
};

export const deleteDialogSession = async (sessionId: number | string) => {
  const response = await httpClient.get(`/dialog/session/delete/${sessionId}`);
  return unwrapResponseData<any>(response);
};

export const hideDialogSession = async (sessionId: number | string) => {
  const response = await httpClient.get(`/dialog/session/hidden/${sessionId}`);
  return unwrapResponseData<any>(response);
};

export const sendDialogMessage = async (payload: Record<string, unknown>) => {
  const response = await httpClient.post("/dialog/message/send", payload);
  return unwrapResponseData<any>(response);
};

export const clearDialogMessages = async (sessionId: number | string) => {
  const response = await httpClient.post("/dialog/message/clear", { sessionId });
  return unwrapResponseData<any>(response);
};
