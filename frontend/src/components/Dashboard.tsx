import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../app/store';
import { fetchTasks } from '../features/tasks/taskThunk';
import TaskList from './TaskList';
import TaskForm from './TaskForm';
import TaskFilter from './TaskFilter.tsx';
import Pagination from './Pagination';

export default function Dashboard() {
    const dispatch = useDispatch<AppDispatch>();
    const { statusFilter, search, pagination } = useSelector((state: RootState) => state.tasks);

    useEffect(() => {
        dispatch(fetchTasks({
            page: pagination.page,
            limit: pagination.limit,
            status: statusFilter === 'all' ? undefined : statusFilter,
            search: search || undefined
        }));
    }, [dispatch, pagination.page, pagination.limit, statusFilter, search]);

    return (
        <div className="space-y-8">
            <header>
                <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">My Tasks</h1>
                <p className="text-gray-500 mt-1 text-sm">Manage your tasks and track your progress.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                <div className="lg:col-span-2 space-y-4">
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                        <TaskFilter />
                    </div>
                    <TaskList />
                    <div className="flex justify-center">
                        <Pagination />
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                    <h2 className="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2">
                        <span className="w-1.5 h-6 bg-indigo-600 rounded-full inline-block" />
                        New Task
                    </h2>
                    <TaskForm />
                </div>
            </div>
        </div>
    );
}
