import type { Note, Tag, SearchResult, GraphData, SystemMetrics } from '@recall/shared';

const BASE_URL = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.error?.message || `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  const json = await res.json();
  return json.data as T;
}

export interface TimelineResponse {
  notes: Note[];
  total: number;
}

export function fetchTimeline(page = 1, limit = 50, tags?: string[]): Promise<TimelineResponse> {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (tags?.length) params.set('tags', tags.join(','));
  return request<TimelineResponse>(`/notes?${params}`);
}

export function fetchSearch(q: string, page = 1, limit = 50): Promise<SearchResult> {
  const params = new URLSearchParams({ q, page: String(page), limit: String(limit) });
  return request<SearchResult>(`/notes/search?${params}`);
}

export function createNote(content: string, tags?: string[]): Promise<Note> {
  return request<Note>('/notes', {
    method: 'POST',
    body: JSON.stringify({ content, tags }),
  });
}

export function updateNote(id: string, data: { content?: string; tags?: string[] }): Promise<Note> {
  return request<Note>(`/notes/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export function deleteNote(id: string): Promise<void> {
  return request<void>(`/notes/${id}`, { method: 'DELETE' });
}

export function fetchTags(): Promise<Tag[]> {
  return request<Tag[]>('/tags');
}

export function fetchDailyRecall(count = 3): Promise<Note[]> {
  return request<Note[]>(`/recall/daily?count=${count}`);
}

export function fetchGraph(): Promise<GraphData> {
  return request<GraphData>('/recall/graph');
}

export function fetchMetrics(): Promise<SystemMetrics> {
  return request<SystemMetrics>('/metrics');
}
