import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../app/store';
import { register } from '../features/auth/authThunk';
import { clearError } from '../features/auth/authSlice';
import { UserPlus, Shield, Loader, CheckCircle, AlertCircle } from 'lucide-react';

export default function RegisterUser() {
  const dispatch = useDispatch<AppDispatch>();
  const { loading, error } = useSelector((state: RootState) => state.auth);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'user' | 'admin'>('user');
  const [success, setSuccess] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    dispatch(clearError());
    setSuccess('');

    try {
      await dispatch(register({ username, password, role })).unwrap();
      setSuccess(`User "${username}" registered successfully as ${role}.`);
      setUsername('');
      setPassword('');
      setRole('user');
    } catch (_) {}
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-indigo-600 p-2 rounded-lg text-white">
          <UserPlus className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Register New User</h1>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          {success && (
            <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
              <CheckCircle className="w-5 h-5 shrink-0" />
              {success}
            </div>
          )}
          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Username</label>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required className="input" placeholder="Choose a username" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="input" placeholder="Set a secure password" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Role</label>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  { id: 'user', label: 'Member', Icon: UserPlus, desc: 'Standard access' },
                  { id: 'admin', label: 'Admin', Icon: Shield, desc: 'Full access' },
                ] as const
              ).map(({ id, label, Icon, desc }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setRole(id)}
                  className={`flex flex-col items-center p-4 border-2 rounded-xl transition-all ${role === id ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}
                >
                  <Icon className="w-6 h-6 mb-1" />
                  <span className="font-bold text-sm">{label}</span>
                  <span className="text-[10px] opacity-60 mt-0.5">{desc}</span>
                </button>
              ))}
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full btn btn-primary py-3 flex items-center justify-center gap-2">
            {loading ? <Loader className="w-5 h-5 animate-spin" /> : <><UserPlus className="w-5 h-5" /> Create Account</>}
          </button>
        </form>
      </div>
    </div>
  );
}
