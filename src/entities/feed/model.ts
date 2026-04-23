export interface FeedItemModel {
  id: number | string;
  targetId: number | string;
  actorId?: number | string;
  actorName?: string;
  actorAvatar?: string;
  contentSummary?: string;
  eventTime?: string;
  raw?: any;
}

export const normalizeFeedItem = (raw: any): FeedItemModel => ({
  id: raw?.id,
  targetId: raw?.targetId,
  actorId: raw?.actorId,
  actorName: raw?.actorName || "",
  actorAvatar: raw?.actorAvatar || "",
  contentSummary: raw?.contentSummary || "",
  eventTime: raw?.eventTime,
  raw
});
