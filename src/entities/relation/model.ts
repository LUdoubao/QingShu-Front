export interface RelationUserModel {
  id: number | string;
  username: string;
  nickname: string;
  avatarUrl: string;
  signature: string;
  follow: boolean;
  rawData?: any;
}

export const normalizeRelationUser = (user: any): RelationUserModel => ({
  id: user?.id,
  username: user?.username || "",
  nickname: user?.nickname || user?.username || "",
  avatarUrl: user?.avatarUrl || "/images/default-avatar.jpg",
  signature: user?.signature || "",
  follow: Boolean(user?.follow),
  rawData: user
});
