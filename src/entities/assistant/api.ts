import { httpClient } from "@/shared/api";

const unwrapAssistantPayload = <T = any>(payload: any): T => {
  if (payload?.code === 200 || payload?.success === true) {
    return payload.data as T;
  }

  return payload as T;
};

export const fetchAssistantDialogs = async (userId: number | string, pageNum = 1, pageSize = 20) => {
  const response = await httpClient.get("/dialog/ai/history", {
    params: {
      userId,
      pageNum,
      pageSize
    }
  });

  return unwrapAssistantPayload(response.data);
};

export const fetchAssistantMessages = async (dialogId: number | string) => {
  const response = await httpClient.get(`/dialog/ai/${dialogId}`);
  return unwrapAssistantPayload(response.data);
};

export const sendAssistantMessage = async (message: Record<string, unknown>) => {
  const response = await httpClient.post("/dialog/ai/message", message);
  return unwrapAssistantPayload(response.data);
};

export const sendAssistantAdminReply = async (reply: Record<string, unknown>) => {
  const response = await httpClient.post("/admin/ai/dialog/reply", reply);
  return unwrapAssistantPayload(response.data);
};

export const updateAssistantDialogStatus = async (dialogId: number | string, status: number) => {
  const response = await httpClient.put(`/admin/ai/dialog/${dialogId}/status`, null, {
    params: {
      status
    }
  });

  return unwrapAssistantPayload(response.data);
};

export const fetchAssistantAdminDialogs = async (query: Record<string, unknown> = {}, pageNum = 1, pageSize = 20) => {
  const response = await httpClient.get("/admin/ai/dialog/list", {
    params: {
      ...query,
      pageNum,
      pageSize
    }
  });

  return unwrapAssistantPayload(response.data);
};
