import httpClient from "@/shared/api/httpClient";
import { getUser } from "@/shared/auth/session";

export const ActionType = {
  VIEW: "view",
  LIKE: "like",
  FAVORITE: "favorite",
  COMMENT: "comment",
  SHARE: "share"
} as const;

export const Scene = {
  HOME: "home",
  DETAIL: "detail",
  RECOMMEND: "recommend",
  HOT: "hot",
  TOPIC: "topic",
  SEARCH: "search",
  PERSONAL: "personal",
  MESSAGE: "message"
} as const;

const generateUUID = () =>
  "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
    const random = (Math.random() * 16) | 0;
    const value = char === "x" ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });

const getUserIdentity = () => {
  const user = getUser<{ id?: number | string }>();
  if (user?.id) {
    return `user_${user.id}`;
  }

  let deviceId = localStorage.getItem("deviceId");
  if (!deviceId) {
    deviceId = `device_${generateUUID()}`;
    localStorage.setItem("deviceId", deviceId);
  }

  return deviceId;
};

type RecordBehaviorOptions = {
  userId?: number | string;
  userIdentity?: string;
  contentId: number | string;
  scene: string;
  actionType: string;
  actionValue?: number;
  duration?: number;
  extra?: Record<string, unknown>;
};

export async function recordBehavior({
  userId,
  userIdentity,
  contentId,
  scene,
  actionType,
  actionValue = 1,
  duration = 0,
  extra
}: RecordBehaviorOptions) {
  try {
    const currentUser = getUser<{ id?: number | string }>();
    const params: Record<string, unknown> = {
      userId: userId || currentUser?.id,
      userIdentity: userIdentity || getUserIdentity(),
      contentId,
      scene,
      actionType,
      actionValue,
      duration,
      ipAddress: "",
      userAgent: navigator.userAgent,
      extra: extra || {},
      createdTime: new Date().toISOString()
    };

    Object.keys(params).forEach((key) => {
      if (params[key] === undefined) {
        delete params[key];
      }
    });

    const response = await httpClient.post("/behavior/record", params);
    if (response.data && response.data.code !== 200) {
      console.warn("[Behavior] record failed:", response.data.message);
    }

    return response.data;
  } catch (error: any) {
    console.debug("[Behavior] record exception:", error?.message || error);
    return null;
  }
}

export const recordView = (
  contentId: number | string,
  scene: string,
  duration = 0,
  extra: Record<string, unknown> = {}
) =>
  recordBehavior({
    contentId,
    scene,
    actionType: ActionType.VIEW,
    duration,
    extra
  });

export const recordLike = (
  contentId: number | string,
  scene: string,
  extra: Record<string, unknown> = {}
) =>
  recordBehavior({
    contentId,
    scene,
    actionType: ActionType.LIKE,
    extra
  });

export const recordFavorite = (
  contentId: number | string,
  scene: string,
  extra: Record<string, unknown> = {}
) =>
  recordBehavior({
    contentId,
    scene,
    actionType: ActionType.FAVORITE,
    extra
  });

export const recordComment = (
  contentId: number | string,
  scene: string,
  extra: Record<string, unknown> = {}
) =>
  recordBehavior({
    contentId,
    scene,
    actionType: ActionType.COMMENT,
    extra
  });

export const recordShare = (
  contentId: number | string,
  scene: string,
  extra: Record<string, unknown> = {}
) =>
  recordBehavior({
    contentId,
    scene,
    actionType: ActionType.SHARE,
    extra
  });

export async function batchRecordBehavior(
  items: Array<{ id?: number | string; contentId?: number | string; extra?: Record<string, unknown> }>,
  scene: string,
  actionType: string
) {
  const promises = items.map((item, index) =>
    new Promise((resolve) => {
      setTimeout(() => {
        recordBehavior({
          contentId: item.id || item.contentId || "",
          scene,
          actionType,
          extra: {
            index,
            ...item.extra
          }
        }).then(resolve);
      }, index * 50);
    })
  );

  return Promise.all(promises);
}

export const autoTrackPageView = (
  scene: string,
  getContentIds: () => Array<number | string> | null | undefined,
  minDuration = 3
) => {
  const startTime = Date.now();
  let tracked = false;

  const handleBeforeUnload = () => {
    if (tracked) {
      return;
    }

    const duration = Math.floor((Date.now() - startTime) / 1000);
    if (duration < minDuration) {
      return;
    }

    const contentIds = getContentIds();
    if (!contentIds?.length) {
      return;
    }

    void recordView(contentIds[0], scene, duration);
    tracked = true;
  };

  window.addEventListener("beforeunload", handleBeforeUnload);

  return () => {
    window.removeEventListener("beforeunload", handleBeforeUnload);
  };
};

export default {
  ActionType,
  Scene,
  recordBehavior,
  recordView,
  recordLike,
  recordFavorite,
  recordComment,
  recordShare,
  batchRecordBehavior,
  autoTrackPageView
};
