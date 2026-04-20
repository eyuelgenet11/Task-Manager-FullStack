import { createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/auth';

export const login = createAsyncThunk(
    'auth/login',
    async (credentials: any, { rejectWithValue }) => {
        try {
            const { data } = await axios.post(`${API_URL}/login`, credentials);
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            return data;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.message || 'Login failed');
        }
    }
);

export const register = createAsyncThunk(
    'auth/register',
    async (userData: any, { rejectWithValue }) => {
        try {
            await axios.post(`${API_URL}/register`, userData);
            return { success: true };
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.message || 'Registration failed');
        }
    }
);

export const loadUserFromStorage = createAsyncThunk(
    'auth/loadUserFromStorage',
    async (_, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem('token');
            const userStr = localStorage.getItem('user');
            if (token && userStr) {
                return { token, user: JSON.parse(userStr) };
            }
            return rejectWithValue('No user in storage');
        } catch (err) {
            return rejectWithValue('Failed to load user from storage');
        }
    }
);

export const promoteUser = createAsyncThunk(
    'auth/promoteUser',
    async (userId: string, { getState, rejectWithValue }) => {
        try {
            const state: any = getState();
            const { data } = await axios.put(
                `${API_URL}/promote/${userId}`,
                {},
                { headers: { Authorization: `Bearer ${state.auth.token}` } }
            );
            return data.user;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.message || 'Failed to promote user');
        }
    }
);

export const fetchUsers = createAsyncThunk(
    'auth/fetchUsers',
    async (_, { getState, rejectWithValue }) => {
        try {
            const state: any = getState();
            const { data } = await axios.get(`${API_URL}/users`, {
                headers: { Authorization: `Bearer ${state.auth.token}` }
            });
            return data.users;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.message || 'Failed to fetch users');
        }
    }
);
