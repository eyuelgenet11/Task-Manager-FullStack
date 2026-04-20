import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../app/store';
import { setStatusFilter, setSearch } from '../features/tasks/taskSlice';
import { Search, X } from 'lucide-react';

export default function TaskFilter() {
  const dispatch = useDispatch<AppDispatch>();
  const { statusFilter, search } = useSelector((state: RootState) => state.tasks);
  const [localSearch, setLocalSearch] = useState(search);

  useEffect(() => {
    const t = setTimeout(() => dispatch(setSearch(localSearch)), 300);
    return () => clearTimeout(t);
  }, [localSearch, dispatch]);

  const filters = [
    { id: 'all', label: 'All' },
    { id: 'pending', label: 'Pending' },
    { id: 'completed', label: 'Done' },
  ];

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <div className="relative flex-1">
        <span className="absolute inset-y-0 left-3 flex items-center text-gray-400 pointer-events-none">
          <Search className="w-4 h-4" />
        </span>
        <input
          type="text"
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          placeholder="Search tasks..."
          className="input pl-9 pr-9"
        />
        {localSearch && (
          <button
            onClick={() => { setLocalSearch(''); dispatch(setSearch('')); }}
            className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
        {filters.map((f) => (
          <button
            key={f.id}
            onClick={() => dispatch(setStatusFilter(f.id))}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
              statusFilter === f.id
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
    </div>
  );
}
