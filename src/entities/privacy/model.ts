export interface PrivacySettingsModel {
  followingVisibility: number;
  followerVisibility: number;
  profileVisibility: number;
  workVisibility: number;
  chatVisibility: number;
  rawData?: any;
}

export const normalizePrivacySettings = (settings: any): PrivacySettingsModel => ({
  followingVisibility: Number(settings?.followingVisibility || 1),
  followerVisibility: Number(settings?.followerVisibility || 1),
  profileVisibility: Number(settings?.profileVisibility || 1),
  workVisibility: Number(settings?.workVisibility || 1),
  chatVisibility: Number(settings?.chatVisibility || 1),
  rawData: settings
});
