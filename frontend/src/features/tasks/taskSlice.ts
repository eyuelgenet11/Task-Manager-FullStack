import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { fetchTasks, deleteTaskAsync, updateTask } from './taskThunk';
import { TaskState, TasksResponse } from './taskTypes';

const initialState: TaskState = {
    tasks: [],
    loading: false,
    filter: 'all',
    statusFilter: 'all',
    search: '',
    error: null,
    pagination: {
        page: 1,
        limit: 10,
        totalItems: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPrevPage: false
    }
};

const taskSlice = createSlice({
    name: 'tasks',
    initialState,
    reducers: {
        setFilter: (state, action: PayloadAction<any>) => {
            state.filter = action.payload;
        },
        setStatusFilter: (state, action: PayloadAction<string>) => {
            state.statusFilter = action.payload;
            state.pagination.page = 1;
        },
        setSearch: (state, action: PayloadAction<string>) => {
            state.search = action.payload;
            state.pagination.page = 1;
        },
        setPage: (state, action: PayloadAction<number>) => {
            state.pagination.page = action.payload;
        },
        clearError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchTasks.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchTasks.fulfilled, (state, action: PayloadAction<TasksResponse>) => {
                state.loading = false;
                state.tasks = action.payload.tasks;
                state.pagination = action.payload.pagination;
            })
            .addCase(fetchTasks.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            .addCase(updateTask.fulfilled, (state, action) => {
                state.tasks = state.tasks.map(t => t.id === action.payload.id ? action.payload : t);
            })
            .addCase(deleteTaskAsync.fulfilled, (state, action) => {
                state.tasks = state.tasks.filter(t => t.id !== action.payload);
            });
    }
});

export const { setFilter, setStatusFilter, setSearch, setPage, clearError } = taskSlice.actions;
export default taskSlice.reducer;
