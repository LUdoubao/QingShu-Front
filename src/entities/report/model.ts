export type ReportStatusValue = 0 | 1 | 2 | 3 | 4;
export type ReportTargetType = 1 | 2 | 3 | 4;

export interface ReportRecordModel {
  id: number | string;
  reportId?: number | string;
  userId?: number | string;
  reportedType: ReportTargetType | number;
  reportedTypeName: string;
  reportedId: string;
  firstCategoryName: string;
  secondCategoryName: string;
  thirdCategoryName: string;
  riskLevel: number;
  riskLevelName: string;
  status: ReportStatusValue | number;
  statusDesc: string;
  handleResult: string;
  handleTime?: string;
  createdTime?: string;
  description: string;
  evidenceUrls: string[];
  rawData?: any;
}

export interface UserReportStatusModel {
  reportId: number | string;
  status: ReportStatusValue | number;
  statusDesc: string;
  handleResult: string;
  handleTime?: string;
  createdTime?: string;
  description: string;
  evidenceUrls: string[];
  rawData?: any;
}

export interface ReportPageModel {
  records: ReportRecordModel[];
  total: number;
  totalPages: number;
  pageNum: number;
  pageSize: number;
  hasMore: boolean;
  rawData?: any;
}

export interface ReportCategoryTreeNodeModel {
  id: number | string;
  name: string;
  level: number;
  children: ReportCategoryTreeNodeModel[];
  rawData?: any;
}

const toNumber = (value: unknown, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const normalizeStringArray = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];
  return value.map((item) => String(item)).filter(Boolean);
};

export const normalizeReportRecord = (raw: any): ReportRecordModel => ({
  id: raw?.id ?? raw?.reportId,
  reportId: raw?.reportId ?? raw?.id,
  userId: raw?.userId,
  reportedType: toNumber(raw?.reportedType) || 1,
  reportedTypeName: raw?.reportedTypeName || "",
  reportedId: String(raw?.reportedId ?? ""),
  firstCategoryName: raw?.firstCategoryName || "",
  secondCategoryName: raw?.secondCategoryName || "",
  thirdCategoryName: raw?.thirdCategoryName || "",
  riskLevel: toNumber(raw?.riskLevel),
  riskLevelName: raw?.riskLevelName || "",
  status: toNumber(raw?.status),
  statusDesc: raw?.statusDesc || "",
  handleResult: raw?.handleResult || "",
  handleTime: raw?.handleTime || "",
  createdTime: raw?.createdTime || "",
  description: raw?.description || "",
  evidenceUrls: normalizeStringArray(raw?.evidenceUrls),
  rawData: raw
});

export const normalizeUserReportStatus = (raw: any): UserReportStatusModel => ({
  reportId: raw?.reportId ?? raw?.id,
  status: toNumber(raw?.status),
  statusDesc: raw?.statusDesc || "",
  handleResult: raw?.handleResult || "",
  handleTime: raw?.handleTime || "",
  createdTime: raw?.createdTime || "",
  description: raw?.description || "",
  evidenceUrls: normalizeStringArray(raw?.evidenceUrls),
  rawData: raw
});

export const normalizeReportPage = (
  raw: any,
  options: {
    pageNum?: number;
    pageSize?: number;
  } = {}
): ReportPageModel => {
  const records = (Array.isArray(raw?.records) ? raw.records : []).map(normalizeReportRecord);
  const total = toNumber(raw?.total, records.length);
  const totalPages = toNumber(raw?.totalPages, Math.max(1, Math.ceil(total / Math.max(toNumber(raw?.pageSize ?? options.pageSize, 10), 1))));
  const pageNum = toNumber(raw?.pageNum ?? options.pageNum, 1);
  const pageSize = toNumber(raw?.pageSize ?? options.pageSize, 10);

  return {
    records,
    total,
    totalPages,
    pageNum,
    pageSize,
    hasMore: pageNum < totalPages,
    rawData: raw
  };
};

export const normalizeReportCategoryTreeNode = (raw: any): ReportCategoryTreeNodeModel => ({
  id: raw?.id,
  name: raw?.name || "",
  level: toNumber(raw?.level, 1),
  children: Array.isArray(raw?.children) ? raw.children.map(normalizeReportCategoryTreeNode) : [],
  rawData: raw
});

export const normalizeReportCategoryTree = (raw: any): ReportCategoryTreeNodeModel[] => {
  const list = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : [];
  return list.map(normalizeReportCategoryTreeNode);
};
