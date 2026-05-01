import { NotificationDetailViewModel, NotificationModel, parseNotificationContent } from "./model";

const stringifyValue = (value: unknown) => {
  if (value == null) return "-";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
};

export const buildNotificationTitle = (notification: NotificationModel) => {
  if (notification.title) return notification.title;

  const content = parseNotificationContent(notification.content);
  const actor = content.operatorUserName || content.userName || "有人";
  const actionMap: Record<string, string> = {
    QUOTE_COMMENT: `${actor} 评论了你的引文`,
    REPLY_COMMENT: `${actor} 回复了你的评论`,
    LIKE_QUOTE: `${actor} 点赞了你的引文`,
    LIKE_COMMENT: `${actor} 点赞了你的评论`,
    VERIFY_QUOTE: "引文审核通知",
    AUDIT_QUOTE: "引文审核结果"
  };

  return actionMap[notification.action || ""] || notification.type || "通知";
};

export const buildNotificationPreview = (notification: NotificationModel) => {
  const content = parseNotificationContent(notification.content);

  return (
    content.message ||
    content.reason ||
    content.commentContent ||
    content.replyContent ||
    content.content ||
    content.quoteContent ||
    stringifyValue(typeof notification.content === "string" ? notification.content : "")
  );
};

export const buildNotificationTargetPath = (notification: NotificationModel) => {
  if (notification.action === "VERIFY_QUOTE") {
    return `/notifications/verifyQuote/detail/${notification.id}`;
  }

  if (notification.action === "AUDIT_QUOTE") {
    return `/notifications/auditQuote/detail/${notification.id}`;
  }

  if (notification.sourceId) {
    return `/quotes/${notification.sourceId}`;
  }

  return `/notifications/detail/${notification.id}`;
};

const buildNotificationFields = (notification: NotificationModel, content: Record<string, any>) => {
  const fields: Array<{ label: string; value: string }> = [];

  if (notification.sourceId) {
    fields.push({ label: "来源 ID", value: stringifyValue(notification.sourceId) });
  }
  if (notification.sourceType) {
    fields.push({ label: "来源类型", value: stringifyValue(notification.sourceType) });
  }
  if (content.submitterName) {
    fields.push({ label: "提交人", value: stringifyValue(content.submitterName) });
  }
  if (content.operatorUserName) {
    fields.push({ label: "触发用户", value: stringifyValue(content.operatorUserName) });
  }
  if (content.result) {
    fields.push({ label: "处理结果", value: stringifyValue(content.result) });
  }
  if (content.reason) {
    fields.push({ label: "原因", value: stringifyValue(content.reason) });
  }
  if (content.commentType != null) {
    fields.push({ label: "评论类型", value: stringifyValue(content.commentType) });
  }

  Object.entries(content).forEach(([key, value]) => {
    if (
      [
        "submitterName",
        "operatorUserName",
        "result",
        "reason",
        "commentType",
        "commentContent",
        "replyContent",
        "quoteContent",
        "content",
        "message"
      ].includes(key)
    ) {
      return;
    }
    fields.push({ label: key, value: stringifyValue(value) });
  });

  return fields;
};

export const buildNotificationDetailViewModel = (
  notification: NotificationModel
): NotificationDetailViewModel => {
  const content = parseNotificationContent(notification.content);
  const action = notification.action || "";
  const title = buildNotificationTitle(notification);
  const preview = buildNotificationPreview(notification);

  let summary = preview || title;
  let description = preview || "打开关联内容查看更多详情。";
  let primaryTargetLabel = "打开关联内容";

  if (action === "AUDIT_QUOTE") {
    summary = content.result ? `审核结果：${stringifyValue(content.result)}` : title;
    description = content.reason || content.quoteContent || preview;
    primaryTargetLabel = "打开引文";
  } else if (action === "VERIFY_QUOTE") {
    summary = content.quoteContent || preview || title;
    description = content.reason || "这条通知需要你进行审核处理。";
    primaryTargetLabel = "打开审核页";
  } else if (action === "LIKE_QUOTE" || action === "LIKE_COMMENT") {
    summary = preview || `${content.operatorUserName || "有人"}与你的内容产生了互动。`;
    description = content.content || content.quoteContent || preview;
    primaryTargetLabel = "打开引文";
  } else if (action === "QUOTE_COMMENT" || action === "REPLY_COMMENT") {
    summary = preview || `${content.operatorUserName || "有人"}回复了你。`;
    description = content.commentContent || content.replyContent || content.content || preview;
    primaryTargetLabel = "打开引文";
  }

  return {
    id: notification.id,
    title,
    subtitle: notification.type,
    summary,
    description,
    action,
    type: notification.type,
    status: notification.status,
    createdTime: notification.createdTime,
    sourceId: notification.sourceId,
    sourceType: notification.sourceType,
    content,
    fields: buildNotificationFields(notification, content),
    primaryTargetPath: buildNotificationTargetPath(notification),
    primaryTargetLabel,
    rawData: notification.rawData
  };
};
