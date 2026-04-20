import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../app/store';
import { fetchUsers, promoteUser } from '../features/auth/authThunk';
import { Shield, User as UserIcon, CheckCircle, Loader } from 'lucide-react';

export default function ManageRoles() {
    const dispatch = useDispatch<AppDispatch>();
    const { users, loading } = useSelector((state: RootState) => state.auth);
    const [selectedUserId, setSelectedUserId] = useState('');

    useEffect(() => {
        if (users.length === 0) {
            dispatch(fetchUsers());
        }
    }, [dispatch, users.length]);

    const handlePromoteSubmit = async (e: any) => {
        e.preventDefault();
        if (!selectedUserId) return;
        await dispatch(promoteUser(selectedUserId)).unwrap();
        setSelectedUserId('');
        dispatch(fetchUsers());
    };

    const nonAdmins = users.filter((u: any) => u.role !== 'admin');

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <div className="bg-indigo-600 p-2 rounded-lg text-white">
                    <Shield className="w-6 h-6" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Manage Roles</h1>
                    <p className="text-gray-400 text-sm">Review user roles and promote to admin.</p>
                </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-6">
                <h3 className="text-sm font-bold text-gray-700 mb-4 uppercase tracking-wider">Promote User</h3>
                <form onSubmit={handlePromoteSubmit} className="flex gap-3">
                    <select 
                        value={selectedUserId} 
                        onChange={(e) => setSelectedUserId(e.target.value)}
                        className="input flex-1"
                    >
                        <option value="">Select a user to promote...</option>
                        {nonAdmins.map((u: any) => (
                            <option key={u.id} value={u.id}>{u.username}</option>
                        ))}
                    </select>
                    <button 
                        type="submit" 
                        disabled={loading || !selectedUserId}
                        className="btn btn-primary"
                    >
                        Promote
                    </button>
                </form>
            </div>

            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                {loading && users.length === 0 ? (
                    <div className="flex items-center justify-center py-16">
                        <Loader className="w-8 h-8 text-indigo-500 animate-spin" />
                    </div>
                ) : (
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">User</th>
                                <th className="px-6 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Role</th>
                                <th className="px-6 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {users.map((u: any) => (
                                <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm ${u.role === 'admin' ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-600'}`}>
                                                {u.username[0].toUpperCase()}
                                            </div>
                                            <span className="font-semibold text-gray-900">{u.username}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${u.role === 'admin' ? 'bg-indigo-50 text-indigo-600' : 'bg-gray-100 text-gray-500'}`}>
                                            {u.role === 'admin' ? <Shield className="w-3 h-3" /> : <UserIcon className="w-3 h-3" />}
                                            {u.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {u.role === 'admin' ? (
                                            <span className="inline-flex items-center gap-1 text-xs text-green-600 font-semibold">
                                                <CheckCircle className="w-3.5 h-3.5" /> Administrator
                                            </span>
                                        ) : (
                                            <span className="text-xs text-gray-400">Regular User</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
