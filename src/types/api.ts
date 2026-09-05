/**
 * Hand-written mirrors of every request/response shape in ai/API_CONTRACT.md.
 * Dates are always `string` (ISO-8601 UTC), never `Date` — the wire format is what the
 * client stores and re-sends; parsing to a `Date` only to reformat it is unnecessary and
 * a common source of timezone bugs.
 */
import type { CategoryColor, CategoryIcon } from '@/constants/taxonomy';

/** The `{ items, page, limit, total, hasMore }` envelope every collection endpoint uses. */
export interface Paginated<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

// ---------------------------------------------------------------------------
// Auth (§2)
// ---------------------------------------------------------------------------

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  createdAt: string;
  /** Only present on `GET /auth/me`. */
  timezone?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse extends AuthTokens {
  user: User;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  acceptedTerms: true;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RefreshRequest {
  refreshToken: string;
}

export interface LogoutRequest {
  refreshToken: string;
}

export interface UpdateMeRequest {
  name?: string;
  avatarUrl?: string | null;
  timezone?: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
}

// ---------------------------------------------------------------------------
// Categories (§3)
// ---------------------------------------------------------------------------

export interface Category {
  id: string;
  name: string;
  icon: CategoryIcon;
  color: CategoryColor;
  taskCount: number;
  createdAt: string;
}

/** The `category` embedded in a task — never a bare id (ai/API_CONTRACT.md §4). */
export interface EmbeddedCategory {
  id: string;
  name: string;
  icon: CategoryIcon;
  color: CategoryColor;
}

export interface ListCategoriesParams {
  includeCompleted?: boolean;
}

export interface CreateCategoryRequest {
  name: string;
  icon: CategoryIcon;
  color: CategoryColor;
}

export type UpdateCategoryRequest = Partial<CreateCategoryRequest>;

export interface DeleteCategoryParams {
  reassignTo?: string;
}

// ---------------------------------------------------------------------------
// Tasks (§4)
// ---------------------------------------------------------------------------

export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskRecurrence = 'none' | 'daily' | 'weekly' | 'monthly';
export type TaskStatus = 'pending' | 'completed';
export type TaskBucket = 'today' | 'upcoming' | 'overdue' | 'completed' | 'nodate';
export type TaskSort = 'dueAt' | '-dueAt' | 'createdAt' | '-createdAt' | 'priority';

export interface LateCompletion {
  isLate: boolean;
  daysLate: number;
  completedOn: string;
}

/** Shape returned by `GET /tasks` list items and `POST /tasks`. */
export interface Task {
  id: string;
  title: string;
  description: string | null;
  category: EmbeddedCategory | null;
  dueAt: string | null;
  hasTime: boolean;
  priority: TaskPriority;
  recurrence: TaskRecurrence;
  status: TaskStatus;
  completedAt: string | null;
  isOverdue: boolean;
  createdAt: string;
  updatedAt: string;
}

/** The extra fields only `GET /tasks/:id` returns. */
export interface TaskDetail extends Task {
  lateCompletion: LateCompletion | null;
  rescheduleCount: number;
  originalDueAt: string | null;
}

export interface ListTasksParams {
  bucket?: TaskBucket;
  status?: TaskStatus;
  categoryId?: string | 'none';
  priority?: TaskPriority;
  from?: string;
  to?: string;
  q?: string;
  sort?: TaskSort;
  page?: number;
  limit?: number;
}

export interface CreateTaskRequest {
  title: string;
  description?: string | null;
  categoryId?: string | null;
  dueDate?: string;
  dueTime?: string;
  priority?: TaskPriority;
  recurrence?: TaskRecurrence;
}

export type UpdateTaskRequest = Omit<Partial<CreateTaskRequest>, 'dueDate'> & { dueDate?: string | null };

export interface RescheduleTaskRequest {
  dueDate: string;
  dueTime?: string;
}

/** `POST /tasks/:id/complete` — wrapped only when the completed task recurs. */
export type CompleteTaskResponse = Task | { task: Task; nextOccurrence: Task };

export function hasNextOccurrence(
  response: CompleteTaskResponse,
): response is { task: Task; nextOccurrence: Task } {
  return 'nextOccurrence' in response;
}

// ---------------------------------------------------------------------------
// Voice (§6)
// ---------------------------------------------------------------------------

/** `POST /voice/transcribe` response. */
export interface TranscribeResponse {
  text: string;
}

/** `POST /voice/parse-task` response — a task draft parsed from a transcript, same shapes as `CreateTaskRequest`. */
export interface ParsedTaskDraft {
  title: string;
  description: string | null;
  categoryId: string | null;
  dueDate: string | null;
  dueTime: string | null;
  recurrence: TaskRecurrence;
  priority: TaskPriority;
}

// ---------------------------------------------------------------------------
// Dashboard (§5)
// ---------------------------------------------------------------------------

export interface DashboardCounts {
  today: number;
  upcoming: number;
  overdue: number;
  completedToday: number;
  noDate: number;
}

export interface DashboardSection {
  key: TaskBucket;
  label: string;
  total: number;
  items: Task[];
}

export interface DashboardSummary {
  counts: DashboardCounts;
  sections: DashboardSection[];
  generatedAt: string;
  timezone: string;
}

export interface DashboardSummaryParams {
  itemsPerSection?: number;
}
