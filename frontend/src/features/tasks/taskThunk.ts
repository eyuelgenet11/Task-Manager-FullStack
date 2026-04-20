import { createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { logout } from '../auth/authSlice';
import { Task, TasksResponse } from './taskTypes';

const API_URL = 'http://localhost:5000/api/tasks';

function getHeaders(state: any) {
    return { Authorization: `Bearer ${state.auth.token}` };
}

export const fetchTasks = createAsyncThunk(
    'tasks/fetchTasks',
    async (params: { page?: number; limit?: number; status?: string; search?: string }, { getState, dispatch, rejectWithValue }) => {
        try {
            const { data } = await axios.get<TasksResponse>(API_URL, {
                params,
                headers: getHeaders(getState()),
            });
            return data;
        } catch (err: any) {
            if (err.response?.status === 401) dispatch(logout());
            return rejectWithValue(err.response?.data?.message || 'Failed to fetch tasks');
        }
    }
);

export const createTask = createAsyncThunk(
    'tasks/createTask',
    async (taskData: { title: string; description?: string }, { getState, dispatch, rejectWithValue }) => {
        try {
            const { data } = await axios.post<{ message: string; task: Task }>(API_URL, taskData, {
                headers: getHeaders(getState()),
            });
            return data.task;
        } catch (err: any) {
            if (err.response?.status === 401) dispatch(logout());
            return rejectWithValue(err.response?.data?.message || 'Failed to create task');
        }
    }
);

export const updateTask = createAsyncThunk(
    'tasks/updateTask',
    async (payload: { id: string | number; title?: string; description?: string; status?: string }, { getState, dispatch, rejectWithValue }) => {
        const { id, ...updates } = payload;
        try {
            const { data } = await axios.put<{ message: string; task: Task }>(
                `${API_URL}/${id}`,
                updates,
                { headers: getHeaders(getState()) }
            );
            return data.task;
        } catch (err: any) {
            if (err.response?.status === 401) dispatch(logout());
            return rejectWithValue(err.response?.data?.message || 'Failed to update task');
        }
    }
);

export const deleteTaskAsync = createAsyncThunk(
    'tasks/deleteTask',
    async (id: string | number, { getState, dispatch, rejectWithValue }) => {
        try {
            await axios.delete(`${API_URL}/${id}`, { headers: getHeaders(getState()) });
            return id;
        } catch (err: any) {
            if (err.response?.status === 401) dispatch(logout());
            return rejectWithValue(err.response?.data?.message || 'Failed to delete task');
        }
    }
);

export const toggleTaskAsync = createAsyncThunk(
    'tasks/toggleTask',
    async (task: Task, { dispatch, rejectWithValue }) => {
        const newStatus = task.status === 'pending' ? 'completed' : 'pending';
        try {
            return await dispatch(updateTask({ id: task.id, status: newStatus })).unwrap();
        } catch (err) {
            return rejectWithValue(err);
        }
    }
);
