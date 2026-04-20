import { useSelector } from 'react-redux';
import { RootState } from '../app/store';
import TaskItem from './TaskItem';
import TaskListLoading from './TaskListLoading';
import { ClipboardList } from 'lucide-react';

export default function TaskList() {
    const { tasks, loading, error } = useSelector((state: RootState) => state.tasks);

    if (loading && tasks.length === 0) {
        return <TaskListLoading />;
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-100 rounded-xl p-8 text-center text-red-600 font-medium">
                {error}
            </div>
        );
    }

    if (tasks.length === 0) {
        return (
            <div className="border-2 border-dashed border-gray-200 rounded-xl py-20 flex flex-col items-center justify-center text-center px-4">
                <ClipboardList className="w-12 h-12 text-gray-300 mb-3" />
                <h3 className="text-lg font-bold text-gray-700">No tasks found</h3>
                <p className="text-gray-400 text-sm mt-1">Try a different filter or create your first task.</p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {tasks.map((task) => (
                <TaskItem key={task.id} task={task} />
            ))}
        </div>
    );
}
