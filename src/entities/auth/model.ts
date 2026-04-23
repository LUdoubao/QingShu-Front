export interface AuthSessionPayload {
  id: number | string;
  token: string;
  username: string;
  nickname?: string;
  avatarUrl?: string;
  email?: string;
  role?: string | number;
  rawData?: any;
}

export interface EditableEmailModel {
  email: string;
}

export interface PasswordUpdateResult {
  success: boolean;
}

export interface RegistrationPayload {
  username: string;
  email: string;
  password: string;
  code?: string;
}

export interface LoginPayload {
  username: string;
  password: string;
}

export interface ForgotPasswordPayload {
  email: string;
  code?: string;
  newPassword?: string;
}

export interface UpdateEmailPayload {
  userId: number | string;
  email: string;
  code: string;
}

export interface UpdatePasswordPayload {
  oldPassword: string;
  newPassword: string;
}

export const normalizeAuthSession = (payload: any): AuthSessionPayload => ({
  id: payload?.id,
  token: payload?.token || "",
  username: payload?.username || "",
  nickname: payload?.nickname || "",
  avatarUrl: payload?.avatarUrl || "",
  email: payload?.email || "",
  role: payload?.role,
  rawData: payload
});

export const normalizeEditableEmail = (email: any): EditableEmailModel => ({
  email: typeof email === "string" ? email : ""
});
