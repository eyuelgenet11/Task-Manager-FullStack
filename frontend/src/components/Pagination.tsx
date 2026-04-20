import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../app/store';
import { setPage } from '../features/tasks/taskSlice';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination() {
  const dispatch = useDispatch<AppDispatch>();
  const { page, totalPages } = useSelector((state: RootState) => state.tasks.pagination);

  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav className="flex items-center gap-2 bg-white border border-gray-100 shadow-sm rounded-xl px-4 py-2">
      <button
        onClick={() => dispatch(setPage(page - 1))}
        disabled={page === 1}
        className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      {pages.map((p) => (
        <button
          key={p}
          onClick={() => dispatch(setPage(p))}
          className={`w-8 h-8 rounded-lg text-sm font-bold transition-all ${
            p === page ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'
          }`}
        >
          {p}
        </button>
      ))}

      <button
        onClick={() => dispatch(setPage(page + 1))}
        disabled={page === totalPages}
        className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </nav>
  );
}
