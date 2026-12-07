import { listOf, qs, request } from "../lib/api";
import type { Paginated } from "../types/api";
import type { CareEvent, EventRegistration } from "../types/event";

type EventListParams = {
  type?: string;
  timeframe?: "upcoming" | "past";
  per_page?: number;
  page?: number;
};

export const eventsService = {
  async list(params: EventListParams = {}): Promise<CareEvent[]> {
    const res = await request<CareEvent[] | { data: CareEvent[] }>(
      `/v1/events${qs(params)}`
    );
    return listOf(res);
  },

  listPage(params: EventListParams = {}): Promise<Paginated<CareEvent>> {
    return request<Paginated<CareEvent>>(`/v1/events${qs(params)}`);
  },

  async get(id: number | string): Promise<CareEvent> {
    const res = await request<{ data: CareEvent } | CareEvent>(`/v1/events/${id}`);
    return "data" in res ? (res.data as CareEvent) : res;
  },

  async myRegistrations(): Promise<EventRegistration[]> {
    const res = await request<EventRegistration[] | { data: EventRegistration[] }>(
      "/v1/events/my/registrations"
    );
    return listOf(res);
  },

  myRegistrationsPage(
    params: { per_page?: number; page?: number } = {},
  ): Promise<Paginated<EventRegistration>> {
    return request<Paginated<EventRegistration>>(
      `/v1/events/my/registrations${qs(params)}`
    );
  },

  async register(id: number | string): Promise<{ message: string; registration?: EventRegistration }> {
    return request<{ message: string; registration?: EventRegistration }>(
      `/v1/events/${id}/register`,
      { method: "POST" }
    );
  },

  async unregister(id: number | string): Promise<{ message: string }> {
    return request<{ message: string }>(`/v1/events/${id}/register`, {
      method: "DELETE",
    });
  },
};
