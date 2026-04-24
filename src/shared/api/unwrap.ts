import { isAxiosError, type AxiosResponse } from "axios";

export interface BusinessResponse<T> {
  code: number;
  data: T;
  message?: string;
  success?: boolean;
  errorCode?: string;
  path?: string;
  status?: number;
}

interface ApiRequestErrorOptions {
  message: string;
  status?: number;
  errorCode?: string;
  path?: string;
  cause?: unknown;
}

type ErrorPayload = Partial<BusinessResponse<unknown>> & {
  errorCode?: string;
  path?: string;
  status?: number | string;
};

const pickMessage = (message: unknown, fallback: string) => {
  return typeof message === "string" && message.trim() ? message.trim() : fallback;
};

const pickNumber = (value: unknown) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

const pickString = (value: unknown) => {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
};

const pickPayload = (value: unknown): ErrorPayload | undefined => {
  return value && typeof value === "object" ? (value as ErrorPayload) : undefined;
};

export class ApiRequestError extends Error {
  status?: number;
  errorCode?: string;
  path?: string;
  cause?: unknown;

  constructor(options: ApiRequestErrorOptions) {
    super(options.message);
    this.name = "ApiRequestError";
    this.status = options.status;
    this.errorCode = options.errorCode;
    this.path = options.path;
    this.cause = options.cause;
  }
}

export const isApiRequestError = (error: unknown): error is ApiRequestError => error instanceof ApiRequestError;

export const toApiRequestError = (error: unknown, fallbackMessage = "请求失败") => {
  if (isApiRequestError(error)) {
    return error;
  }

  if (isAxiosError(error)) {
    const payload = pickPayload(error.response?.data);
    const responseMessage =
      typeof error.response?.data === "string" ? error.response.data : payload?.message;

    return new ApiRequestError({
      message: pickMessage(responseMessage, error.message || fallbackMessage),
      status: error.response?.status ?? pickNumber(payload?.status),
      errorCode: pickString(payload?.errorCode) ?? (payload?.code != null ? String(payload.code) : undefined),
      path: pickString(payload?.path) ?? pickString(error.config?.url),
      cause: error
    });
  }

  if (error instanceof Error) {
    return new ApiRequestError({
      message: pickMessage(error.message, fallbackMessage),
      cause: error
    });
  }

  return new ApiRequestError({
    message: fallbackMessage,
    cause: error
  });
};

export const unwrapResponseData = <T>(response: AxiosResponse<BusinessResponse<T>>): T => {
  const payload = response.data;
  if (payload?.code === 200 || payload?.success === true) {
    return payload.data;
  }

  throw new ApiRequestError({
    message: pickMessage(payload?.message, "请求失败"),
    status: response.status ?? pickNumber(payload?.status),
    errorCode: pickString(payload?.errorCode) ?? (payload?.code != null ? String(payload.code) : undefined),
    path: pickString(payload?.path) ?? pickString(response.request?.responseURL) ?? pickString(response.config?.url)
  });
};
