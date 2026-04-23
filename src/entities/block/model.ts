export interface BlockedUserModel {
  id: number | string;
  nickname: string;
  avatarUrl: string;
  blockTime: string;
  rawData?: any;
}

export const normalizeBlockedUser = (user: any): BlockedUserModel => ({
  id: user?.id,
  nickname: user?.nickname || user?.username || "Unknown User",
  avatarUrl: user?.avatarUrl || "/images/default-avatar.jpg",
  blockTime: user?.blockTime || user?.createdTime || "",
  rawData: user
});
