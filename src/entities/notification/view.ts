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
  const actor = content.operatorUserName || content.userName || "Someone";
  const actionMap: Record<string, string> = {
    QUOTE_COMMENT: `${actor} commented on your quote`,
    REPLY_COMMENT: `${actor} replied to your comment`,
    LIKE_QUOTE: `${actor} liked your quote`,
    LIKE_COMMENT: `${actor} liked your comment`,
    VERIFY_QUOTE: "Quote verification",
    AUDIT_QUOTE: "Quote audit result"
  };

  return actionMap[notification.action || ""] || notification.type || "Notification";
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
    fields.push({ label: "Source ID", value: stringifyValue(notification.sourceId) });
  }
  if (notification.sourceType) {
    fields.push({ label: "Source Type", value: stringifyValue(notification.sourceType) });
  }
  if (content.submitterName) {
    fields.push({ label: "Submitter", value: stringifyValue(content.submitterName) });
  }
  if (content.operatorUserName) {
    fields.push({ label: "Actor", value: stringifyValue(content.operatorUserName) });
  }
  if (content.result) {
    fields.push({ label: "Result", value: stringifyValue(content.result) });
  }
  if (content.reason) {
    fields.push({ label: "Reason", value: stringifyValue(content.reason) });
  }
  if (content.commentType != null) {
    fields.push({ label: "Comment Type", value: stringifyValue(content.commentType) });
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
  let description = preview || "Open the linked content for more details.";
  let primaryTargetLabel = "Open Related Content";

  if (action === "AUDIT_QUOTE") {
    summary = content.result ? `Audit Result: ${stringifyValue(content.result)}` : title;
    description = content.reason || content.quoteContent || preview;
    primaryTargetLabel = "Open Quote";
  } else if (action === "VERIFY_QUOTE") {
    summary = content.quoteContent || preview || title;
    description = content.reason || "This notification requires a review decision.";
    primaryTargetLabel = "Open Review";
  } else if (action === "LIKE_QUOTE" || action === "LIKE_COMMENT") {
    summary = preview || `${content.operatorUserName || "Someone"} reacted to your content.`;
    description = content.content || content.quoteContent || preview;
    primaryTargetLabel = "Open Quote";
  } else if (action === "QUOTE_COMMENT" || action === "REPLY_COMMENT") {
    summary = preview || `${content.operatorUserName || "Someone"} replied to you.`;
    description = content.commentContent || content.replyContent || content.content || preview;
    primaryTargetLabel = "Open Quote";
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
