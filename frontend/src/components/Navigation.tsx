import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../app/store';
import { logout } from '../features/auth/authSlice';
import { CheckSquare, LogOut, Settings, PlusCircle, User } from 'lucide-react';

export default function Navigation() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.auth.user);

  function handleLogout() {
    dispatch(logout());
    navigate('/login');
  }

  return (
    <nav className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-30">
      <div className="container mx-auto px-4 max-w-6xl flex items-center justify-between h-16">
        <Link to="/" className="flex items-center space-x-2 text-indigo-600 font-bold text-xl">
          <CheckSquare className="w-7 h-7" />
          <span>TaskManager</span>
        </Link>

        <div className="hidden md:flex items-center space-x-6 text-sm font-medium text-gray-600">
          <Link to="/" className="hover:text-indigo-600 transition-colors">Dashboard</Link>
          {user?.role === 'admin' && (
            <>
              <Link to="/admin/register" className="flex items-center gap-1 hover:text-indigo-600 transition-colors">
                <PlusCircle className="w-4 h-4" />
                Register User
              </Link>
              <Link to="/admin/roles" className="flex items-center gap-1 hover:text-indigo-600 transition-colors">
                <Settings className="w-4 h-4" />
                Manage Roles
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-sm font-semibold text-gray-800">{user?.username}</span>
            <span className="text-xs text-gray-400 capitalize">{user?.role}</span>
          </div>
          <div className="w-9 h-9 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 border border-indigo-100">
            <User className="w-5 h-5" />
          </div>
          <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </nav>
  );
}
