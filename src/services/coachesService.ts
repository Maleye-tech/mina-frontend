import { listOf, qs, request } from "../lib/api";
import type { Coach } from "../types/coach";

export type CoachStatus = {
  configured: boolean;
  provider: string;
  model: string;
};

export type CoachMessageItem = {
  id: number;
  coach_session_id: number;
  role: "user" | "assistant";
  body: string;
  created_at: string;
};

export type CoachSessionItem = {
  id: number;
  title: string;
  last_message_at?: string;
  created_at: string;
  messages?: CoachMessageItem[];
};

export type CoachChatHistoryItem = {
  role: "user" | "assistant";
  content: string;
};

export type CoachChatReply = {
  reply: string;
  model: string;
  latency_ms?: number;
  user_message?: CoachMessageItem;
  assistant_message?: CoachMessageItem;
};

export const coachesService = {
  async list(params: { specialty?: string; per_page?: number; page?: number } = {}): Promise<Coach[]> {
    const res = await request<Coach[] | { data: Coach[] }>(
      `/v1/coaches${qs(params)}`
    );
    return listOf(res);
  },

  async get(id: number | string): Promise<Coach> {
    const res = await request<{ data: Coach } | Coach>(`/v1/coaches/${id}`);
    return "data" in res ? (res.data as Coach) : (res as Coach);
  },

  async status(): Promise<CoachStatus> {
    return request<CoachStatus>("/v1/coach/status");
  },

  async listSessions(): Promise<CoachSessionItem[]> {
    const res = await request<CoachSessionItem[] | { data: CoachSessionItem[] }>("/v1/coach/sessions");
    return listOf(res);
  },

  async createSession(title?: string): Promise<CoachSessionItem> {
    const res = await request<{ data: CoachSessionItem }>("/v1/coach/sessions", {
      method: "POST",
      body: { title },
    });
    return res.data;
  },

  async sendMessageToSession(sessionId: number, message: string): Promise<CoachChatReply> {
    const res = await request<{ data: CoachChatReply }>(`/v1/coach/sessions/${sessionId}/messages`, {
      method: "POST",
      body: { message },
    });
    return res.data;
  },

  async chat(message: string, history: CoachChatHistoryItem[] = []): Promise<CoachChatReply> {
    const res = await request<{ data: CoachChatReply }>("/v1/coach/chat", {
      method: "POST",
      body: { message, history },
    });
    return res.data;
  },
};
