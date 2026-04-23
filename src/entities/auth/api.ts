import { httpClient, unwrapResponseData } from "@/shared/api";
import {
  EditableEmailModel,
  ForgotPasswordPayload,
  LoginPayload,
  normalizeAuthSession,
  normalizeEditableEmail,
  RegistrationPayload,
  UpdateEmailPayload,
  UpdatePasswordPayload
} from "./model";

export const requestRegistrationCode = async (payload: RegistrationPayload) => {
  const response = await httpClient.post("/user/register", {
    username: payload.username,
    email: payload.email,
    password: payload.password
  });
  return unwrapResponseData<any>(response);
};

export const registerUser = async (payload: RegistrationPayload) => {
  const response = await httpClient.post("/user/verify", {
    username: payload.username,
    email: payload.email,
    password: payload.password,
    code: payload.code
  });
  return unwrapResponseData<any>(response);
};

export const loginUser = async (payload: LoginPayload) => {
  const response = await httpClient.post("/user/login", payload);
  return normalizeAuthSession(unwrapResponseData<any>(response));
};

export const requestPasswordResetCode = async (payload: ForgotPasswordPayload) => {
  const response = await httpClient.post("/user/forgot-password/code", {
    email: payload.email
  });
  return unwrapResponseData<any>(response);
};

export const verifyPasswordResetCode = async (payload: ForgotPasswordPayload) => {
  const response = await httpClient.post("/user/forgot-password/verify", {
    email: payload.email,
    code: payload.code
  });
  return unwrapResponseData<any>(response);
};

export const resetPassword = async (payload: ForgotPasswordPayload) => {
  const response = await httpClient.post("/user/forgot-password/reset", {
    email: payload.email,
    code: payload.code,
    newPassword: payload.newPassword
  });
  return unwrapResponseData<any>(response);
};

export const checkEmailAvailable = async (email: string) => {
  const response = await httpClient.post(`/user/check/email?email=${encodeURIComponent(email)}`);
  return Boolean(unwrapResponseData<any>(response));
};

export const sendEmailVerificationCode = async (email: string) => {
  const response = await httpClient.post(
    `/user/send-email-verify-code?email=${encodeURIComponent(email)}`
  );
  return unwrapResponseData<any>(response);
};

export const updateEmail = async (payload: UpdateEmailPayload) => {
  const response = await httpClient.post("/user/update-email", payload);
  return unwrapResponseData<any>(response);
};

export const updatePassword = async (payload: UpdatePasswordPayload) => {
  const response = await httpClient.post("/user/password", payload);
  return unwrapResponseData<any>(response);
};

export const logoutUser = async () => {
  const response = await httpClient.post("/user/logout");
  return unwrapResponseData<any>(response);
};

export const fetchEditableEmail = async (): Promise<EditableEmailModel> => {
  const response = await httpClient.get("/user/editGetEmail");
  return normalizeEditableEmail(unwrapResponseData<any>(response));
};
