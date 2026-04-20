export type TaskFilter = "all" | "completed" | "active";
export type TaskStatus = "pending" | "completed";

export interface Task {
    id: number | string;
    title: string;
    description?: string;
    status: TaskStatus;
    user_id?: number | string;
    created_at?: string;
    updated_at?: string;
}

export interface Pagination {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
}

export interface TaskState {
    tasks: Task[];
    loading: boolean;
    filter: TaskFilter;
    statusFilter: string;
    search: string;
    error: string | null;
    pagination: Pagination;
}

export interface TasksResponse {
    tasks: Task[];
    pagination: Pagination;
}
