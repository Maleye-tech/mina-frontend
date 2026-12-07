import { listOf, qs, request } from "../lib/api";
import type {
  ProgressHistoryItem,
  ProgressHistoryPage,
  ProgressSummary,
  ProgressWeakPoint,
  SubjectProgressStats,
} from "../types/progress";

function normalizeHistoryPage(
  res: ProgressHistoryPage | ProgressHistoryItem[],
): ProgressHistoryPage {
  if (Array.isArray(res)) {
    return {
      data: res,
      meta: {
        current_page: 1,
        last_page: 1,
        per_page: res.length,
        total: res.length,
      },
    };
  }
  return res;
}

export const progressService = {
  async getSummary(): Promise<ProgressSummary> {
    const res = await request<ProgressSummary | { data: ProgressSummary }>("/v1/progress");
    if ("data" in res && res.data && "sessions_count" in res.data) {
      return res.data;
    }
    return res as ProgressSummary;
  },

  async getSubjectStats(params: { subject_id?: number } = {}): Promise<SubjectProgressStats[]> {
    const res = await request<SubjectProgressStats[] | { data: SubjectProgressStats[] }>(
      `/v1/progress/stats${qs(params)}`,
    );
    return listOf(res);
  },

  async getHistoryPage(
    params: { subject_id?: number; per_page?: number; page?: number } = {},
  ): Promise<ProgressHistoryPage> {
    const res = await request<ProgressHistoryPage | ProgressHistoryItem[]>(
      `/v1/progress/history${qs(params)}`,
    );
    return normalizeHistoryPage(res);
  },

  async getWeakPoints(limit = 10): Promise<ProgressWeakPoint[]> {
    const res = await request<ProgressWeakPoint[] | { data: ProgressWeakPoint[] }>(
      `/v1/progress/weak-points${qs({ limit })}`,
    );
    return listOf(res);
  },
};
