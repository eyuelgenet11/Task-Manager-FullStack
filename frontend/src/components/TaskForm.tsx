import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../app/store';
import { createTask, fetchTasks } from '../features/tasks/taskThunk';
import { useTaskForm } from '../hooks/useTaskForm';
import { Send, AlertCircle, Loader } from 'lucide-react';

export default function TaskForm() {
    const dispatch = useDispatch<AppDispatch>();
    const { loading, pagination, statusFilter, search } = useSelector((state: RootState) => state.tasks);
    const { title, description, error, handleTitleChange, handleDescriptionChange, validate, reset } = useTaskForm();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        try {
            await dispatch(createTask({ title, description })).unwrap();
            reset();
            dispatch(fetchTasks({ 
                page: 1, 
                limit: pagination.limit, 
                status: statusFilter === 'all' ? undefined : statusFilter, 
                search: search || undefined 
            }));
        } catch (err) {}
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 px-3 py-2 rounded-lg text-xs">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {error}
                </div>
            )}

            <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Title *</label>
                <input
                    type="text"
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="e.g. Finish the report"
                    className="input"
                    disabled={loading}
                />
            </div>

            <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Description</label>
                <textarea
                    value={description}
                    onChange={(e) => handleDescriptionChange(e.target.value)}
                    placeholder="Optional details..."
                    rows={4}
                    className="input resize-none"
                    disabled={loading}
                />
            </div>

            <button
                type="submit"
                disabled={loading || !title.trim()}
                className="w-full btn btn-primary py-3 flex items-center justify-center gap-2"
            >
                {loading ? <Loader className="w-5 h-5 animate-spin" /> : <><Send className="w-4 h-4" /> Create Task</>}
            </button>
        </form>
    );
}
