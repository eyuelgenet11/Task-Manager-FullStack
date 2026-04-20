import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice.ts';
import taskReducer from '../features/tasks/taskSlice.ts';
import { AuthState } from '../features/auth/authTypes';
import { TaskState } from '../features/tasks/taskTypes';

export interface RootState {
    auth: AuthState;
    tasks: TaskState;
}

export const store = configureStore({
    reducer: {
        auth: authReducer,
        tasks: taskReducer,
    },
});

export type AppDispatch = typeof store.dispatch;
