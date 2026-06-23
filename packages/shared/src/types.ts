export interface Note {
  id: string;
  userId: string;
  content: string;
  type: 'text' | 'link';
  url?: string | null;
  title?: string | null;
  favicon?: string | null;
  preview?: string | null;
  createdAt: string;
  updatedAt: string;
  tags: Tag[];
}

export interface Tag {
  id: string;
  name: string;
  color?: string | null;
}

export interface NoteTag {
  noteId: string;
  tagId: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface CreateNotePayload {
  content: string;
  tags?: string[];
}

export interface UpdateNotePayload {
  content?: string;
  tags?: string[];
}

export interface SearchResult {
  notes: Note[];
  total: number;
  query: string;
}

export interface ApiResponse<T> {
  data: T;
  error?: never;
}

export interface ApiError {
  data?: never;
  error: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface SearchParams extends PaginationParams {
  q: string;
  tags?: string[];
}

export interface TimelineParams extends PaginationParams {
  tags?: string[];
}

export function isUrl(text: string): boolean {
  try {
    const url = new URL(text);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function extractDomain(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

export interface SystemEvent {
  id: string;
  type: 'note_created' | 'note_updated' | 'note_deleted';
  payload: Record<string, unknown>;
  noteId: string | null;
  createdAt: string;
}

export interface GraphData {
  nodes: Array<{ id: string; label: string; group: string; weight: number }>;
  edges: Array<{ source: string; target: string; weight: number }>;
}

export interface SystemMetrics {
  totalRequests: number;
  recentRequests: number;
  averageDurationMs: number;
  percentiles: { p50: number; p95: number; p99: number };
  statusCodes: Record<string, number>;
  pathCounts: Record<string, number>;
  methodCounts: Record<string, number>;
  uptime: number;
  memory: { rss: number; heapTotal: number; heapUsed: number; external: number };
}
