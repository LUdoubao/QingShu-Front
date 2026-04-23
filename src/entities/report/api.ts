import { httpClient, unwrapResponseData } from "@/shared/api";
import {
  normalizeReportCategoryTree,
  normalizeReportPage,
  normalizeReportRecord,
  normalizeUserReportStatus,
  type ReportCategoryTreeNodeModel,
  type ReportPageModel,
  type ReportRecordModel,
  type UserReportStatusModel
} from "./model";

export const submitReport = async (payload: Record<string, unknown>, userId?: number | string) => {
  const response = await httpClient.post("/user/report/submit", payload, {
    headers: userId ? { userId } : undefined,
    skipErrorHandler: true
  });
  return unwrapResponseData<any>(response);
};

export const fetchUserReportPage = async (params: {
  pageNum?: number;
  pageSize?: number;
  status?: number | string | null;
}): Promise<ReportPageModel> => {
  const response = await httpClient.get("/user/report/my", {
    params: {
      pageNum: params.pageNum ?? 1,
      pageSize: params.pageSize ?? 10,
      status: params.status ?? undefined
    }
  });

  return normalizeReportPage(unwrapResponseData<any>(response) || {}, {
    pageNum: params.pageNum ?? 1,
    pageSize: params.pageSize ?? 10
  });
};

export const fetchAdminReportPage = async (params: {
  pageNum?: number;
  pageSize?: number;
  status?: number | null;
  reportedType?: number | null;
  riskLevel?: number | null;
  firstCategoryId?: number | string | null;
  secondCategoryId?: number | string | null;
  thirdCategoryId?: number | string | null;
  startTime?: string;
  endTime?: string;
}): Promise<ReportPageModel> => {
  const response = await httpClient.post("/user/admin/report/query", {
    pageNum: params.pageNum ?? 1,
    pageSize: params.pageSize ?? 10,
    status: params.status ?? undefined,
    reportedType: params.reportedType ?? undefined,
    riskLevel: params.riskLevel ?? undefined,
    firstCategoryId: params.firstCategoryId ?? undefined,
    secondCategoryId: params.secondCategoryId ?? undefined,
    thirdCategoryId: params.thirdCategoryId ?? undefined,
    startTime: params.startTime || undefined,
    endTime: params.endTime || undefined
  });

  return normalizeReportPage(unwrapResponseData<any>(response) || {}, {
    pageNum: params.pageNum ?? 1,
    pageSize: params.pageSize ?? 10
  });
};

export const fetchUserReportStatus = async (reportId: number | string): Promise<UserReportStatusModel> => {
  const response = await httpClient.get(`/user/report/status/${reportId}`);
  return normalizeUserReportStatus(unwrapResponseData<any>(response));
};

export const fetchAdminReportDetail = async (reportId: number | string): Promise<ReportRecordModel> => {
  const response = await httpClient.get(`/user/admin/report/${reportId}`);
  return normalizeReportRecord(unwrapResponseData<any>(response));
};

export const handleAdminReportReview = async (payload: {
  reportId: number | string;
  reportedId: string;
  reportedType: number;
  reviewerId: number | string;
  reviewResult: number;
  reviewOpinion?: string;
}) => {
  const response = await httpClient.post("/user/admin/report/handle", payload);
  return unwrapResponseData<boolean>(response);
};

export const fetchReportCategoryTree = async (): Promise<ReportCategoryTreeNodeModel[]> => {
  const response = await httpClient.get("/user/report/category/tree");
  return normalizeReportCategoryTree(response.data);
};
