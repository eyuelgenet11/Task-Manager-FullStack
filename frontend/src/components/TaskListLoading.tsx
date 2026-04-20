import { Loader } from 'lucide-react';

const TaskListLoading = () => {
    return (
        <div className="flex flex-col items-center justify-center py-24 gap-3">
            <Loader className="w-10 h-10 text-indigo-500 animate-spin" />
            <p className="text-gray-400 text-sm">Loading tasks...</p>
        </div>
    );
};

export default TaskListLoading;
